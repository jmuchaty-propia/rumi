"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { sendContactMessage } from "@/lib/queries";
import { useAuth } from "@/lib/auth";
import { Chips, Field, inputCls } from "@/components/form-bits";

const TOPICS: [string, string][] = [
  ["general", "Pregunta"],
  ["anuncio", "Un anuncio"],
  ["estafa", "Reportar estafa"],
  ["cuenta", "Mi cuenta o mis datos"],
  ["profesional", "Plan profesional (+5 anuncios)"],
  ["instagram", "Promocionar en Instagram"],
  ["alianzas", "Residencias y colivings"],
];

export default function ContactoPage() {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", topic: "general", message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const tema = q.get("tema");
    const anuncio = q.get("anuncio");
    if (tema && TOPICS.some(([k]) => k === tema)) {
      setForm((f) => ({
        ...f,
        topic: tema,
        message:
          f.message ||
          (tema === "instagram" && anuncio
            ? `Quiero promocionar mi anuncio en el Instagram de Rumi: ${window.location.origin}/habitacion/${anuncio}`
            : tema === "profesional"
            ? "Quiero publicar más de 5 anuncios. Tengo … habitaciones/estudios en …"
            : ""),
      }));
    }
  }, []);

  useEffect(() => {
    setForm((f) => ({
      ...f,
      name: f.name || [profile?.name, profile?.last_name].filter(Boolean).join(" "),
      email: f.email || user?.email || "",
    }));
  }, [user, profile]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        topic: form.topic,
        message: form.message.trim(),
      });
      setSent(true);
    } catch {
      setError("No se pudo enviar. Intenta de nuevo en un momento.");
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-3">
        <div className="w-14 h-14 bg-primary-light rounded-full flex items-center justify-center mx-auto">
          <Check size={28} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-ink">Mensaje enviado</h1>
        <p className="text-sm text-muted">Te responderemos a {form.email} lo antes posible.</p>
      </div>
    );

  return (
    <div className="max-w-lg mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Contacto</h1>
        <p className="text-sm text-muted mt-1">
          Preguntas, reportes de anuncios sospechosos, solicitudes sobre tus datos o alianzas con residencias.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Tema">
          <Chips options={TOPICS} value={form.topic} onChange={(v) => setForm({ ...form, topic: v })} />
        </Field>
        <Field label="Nombre">
          <input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Correo">
          <input required type="email" maxLength={200} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Mensaje">
          <textarea
            required
            rows={5}
            maxLength={3000}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={inputCls + " resize-none"}
            placeholder={form.topic === "estafa" ? "Pega el link del anuncio y cuéntanos qué pasó." : ""}
          />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg disabled:opacity-60">
          {busy ? "Enviando…" : "Enviar mensaje"}
        </button>
      </form>
    </div>
  );
}
