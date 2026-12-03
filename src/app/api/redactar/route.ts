import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";

// Redacta título y descripción de un anuncio con Claude a partir de los datos del formulario.
// Requiere sesión iniciada (token de Supabase) y ANTHROPIC_API_KEY en el servidor.

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = "claude-haiku-5-5";

const SYSTEM = `Eres quien redacta los anuncios de Rumi, una web venezolana para alquilar habitaciones, anexos y estudios a mediano y largo plazo.
Escribe en español venezolano neutro, cercano y claro. Nada de exageraciones ni mayúsculas gritonas ni emojis.

Reglas:
- Usa SOLO los datos que recibes. No inventes servicios, medidas, cercanías ni condiciones que no estén.
- Si quien publica escribió notas propias, respétalas y aprovéchalas: son la fuente más importante.
- Nunca digas "el dueño" ni "propietario": si hace falta, di "quien publica" o habla en primera persona ("ofrezco", "buscamos").
- Nunca prometas "sin intermediarios".
- No incluyas teléfonos, correos, enlaces ni la dirección exacta.
- Título: máximo 70 caracteres, que diga el tipo de espacio, lo más atractivo y la zona. Ej: "Habitación con baño privado en Los Palos Grandes".
- Descripción: 3 a 6 frases en uno o dos párrafos. Primero el espacio, luego la casa o edificio (planta, agua, internet si aplica), y al final a quién va dirigido y las condiciones importantes.`;

const SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    description: { type: "string" },
  },
  required: ["title", "description"],
  additionalProperties: false,
} as const;

function json(body: unknown, status = 200) {
  return Response.json(body, { status });
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return json({ error: "La redacción con IA no está activada todavía." }, 503);
  }

  // Solo usuarios con sesión iniciada
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Inicia sesión para usar la IA." }, 401);
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  const { data: auth } = await supabase.auth.getUser(token);
  if (!auth.user) return json({ error: "Inicia sesión para usar la IA." }, 401);

  let body: { facts?: unknown; notes?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Datos inválidos." }, 400);
  }
  const facts = Array.isArray(body.facts)
    ? body.facts.filter((f): f is string => typeof f === "string").slice(0, 60).map((f) => f.slice(0, 200))
    : [];
  const notes = typeof body.notes === "string" ? body.notes.slice(0, 2000) : "";
  if (facts.length < 2 && notes.trim().length < 15) {
    return json({ error: "Completa primero algunos datos del anuncio (tipo, precio, ubicación…) o escribe unas notas." }, 400);
  }

  const prompt =
    `Datos del anuncio:\n${facts.map((f) => `- ${f}`).join("\n")}\n\n` +
    (notes.trim() ? `Notas de quien publica:\n"""\n${notes.trim()}\n"""\n\n` : "") +
    "Redacta el título y la descripción.";

  try {
    const client = new Anthropic();
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4000,
      system: SYSTEM,
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      messages: [{ role: "user", content: prompt }],
    });

    if (response.stop_reason === "refusal") {
      return json({ error: "La IA no pudo redactar este anuncio. Escríbelo a mano." }, 422);
    }
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") throw new Error("sin texto");
    const out = JSON.parse(text.text) as { title: string; description: string };
    return json({ title: out.title.slice(0, 120), description: out.description.slice(0, 3000) });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return json({ error: "La IA está muy solicitada. Intenta en un minuto." }, 429);
    }
    console.error("[redactar]", err);
    return json({ error: "No se pudo redactar ahora. Intenta de nuevo o escríbelo a mano." }, 502);
  }
}
