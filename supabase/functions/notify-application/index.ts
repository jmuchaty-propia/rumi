// Edge Function: aviso por correo a quien publica cuando recibe una postulación.
// La llama el trigger `applications_notify_owner` (migración 0009).
//
// Desplegar (sin verificación JWT: la protege el secreto compartido):
//   npx supabase functions deploy notify-application --no-verify-jwt --project-ref tukspnosednulwcbqcph
//
// Secretos de la función (Supabase > Edge Functions > Secrets):
//   NOTIFY_SECRET   obligatorio, igual que `notify_application_secret` en Vault
//   RESEND_API_KEY  sin él la función no envía nada (solo lo registra en los logs)
//   MAIL_FROM       opcional, p. ej. "Rumi <avisos@rumive.com>" (dominio verificado en Resend)
//   SITE_URL        opcional, por defecto https://rumi-beta-five.vercel.app
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya los pone Supabase.

import { createClient } from "npm:@supabase/supabase-js@2";

const SITE_URL = (Deno.env.get("SITE_URL") || "https://rumi-beta-five.vercel.app").replace(/\/$/, "");
const MAIL_FROM = Deno.env.get("MAIL_FROM") || "Rumi <avisos@rumive.com>";

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  const secret = Deno.env.get("NOTIFY_SECRET");
  if (!secret || req.headers.get("x-notify-secret") !== secret) {
    return json({ error: "unauthorized" }, 401);
  }

  let applicationId: string | undefined;
  try {
    applicationId = (await req.json())?.application_id;
  } catch {
    // cuerpo inválido
  }
  if (!applicationId) return json({ error: "application_id requerido" }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  const { data: app, error: appErr } = await admin
    .from("applications")
    .select("id, room_id, applicant_id, message, rooms(title, owner_id), profiles(name)")
    .eq("id", applicationId)
    .maybeSingle();
  if (appErr || !app) return json({ error: "postulación no encontrada" }, 404);

  const room = app.rooms as unknown as { title: string; owner_id: string | null } | null;
  if (!room?.owner_id) return json({ skipped: "anuncio sin cuenta" });

  const { data: owner } = await admin.auth.admin.getUserById(room.owner_id);
  const to = owner?.user?.email;
  if (!to) return json({ skipped: "quien publica no tiene correo" });

  const { data: ownerProfile } = await admin.from("profiles").select("name").eq("id", room.owner_id).maybeSingle();
  const applicant = (app.profiles as unknown as { name: string } | null)?.name?.trim() || "Alguien";
  const hello = ownerProfile?.name?.trim() ? `Hola, ${ownerProfile.name.trim()}:` : "Hola:";
  const link = `${SITE_URL}/cuenta/anuncio/${app.room_id}`;
  const title = room.title || "tu anuncio";

  const subject = `${applicant} se postuló a “${title}”`;
  const text =
    `${hello}\n\n${applicant} se postuló a tu anuncio “${title}” en Rumi.\n\n` +
    `Mira su perfil y, si te interesa, escríbele por WhatsApp desde aquí:\n${link}\n\n` +
    `— El equipo de Rumi`;
  const html = `
<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1f1b2e">
  <p style="font-size:20px;font-weight:800;color:#7C3AED;margin:0 0 16px">rumi</p>
  <p>${escapeHtml(hello)}</p>
  <p><strong>${escapeHtml(applicant)}</strong> se postuló a tu anuncio <strong>“${escapeHtml(title)}”</strong>.</p>
  <p>Mira su perfil y, si te interesa, escríbele por WhatsApp.</p>
  <p style="margin:24px 0">
    <a href="${link}" style="background:#7C3AED;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;display:inline-block">Ver postulación</a>
  </p>
  <p style="font-size:12px;color:#6b7280">Recibes este correo porque publicaste un anuncio en Rumi.</p>
</div>`;

  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    console.log(`[notify-application] sin RESEND_API_KEY; no se envía a ${to}: ${subject}`);
    return json({ skipped: "sin RESEND_API_KEY" });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: MAIL_FROM, to: [to], subject, text, html }),
  });
  if (!res.ok) {
    const detail = await res.text();
    console.error(`[notify-application] Resend ${res.status}: ${detail}`);
    return json({ error: "fallo al enviar" }, 502);
  }
  return json({ sent: true });
});
