"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Flag, Inbox, Mail, RotateCcw, X } from "lucide-react";
import { RequireAuth } from "@/components/require-auth";
import { SafeImg, WhatsAppIcon } from "@/components/ui";
import {
  AdminMessage,
  AdminReport,
  AdminRoom,
  amIAdmin,
  getContactMessages,
  getReports,
  getRoomsForReview,
  markDone,
  reviewRoom,
} from "@/lib/queries";
import { FEATURES, REPORT_REASONS, ROOM_TYPE_LABELS } from "@/lib/types";

type Tab = "anuncios" | "denuncias" | "mensajes";

const REJECT_REASONS = [
  "Las fotos no muestran la habitación",
  "Faltan datos o la descripción no es clara",
  "Parece una estafa o información falsa",
  "No es una habitación, anexo o estudio",
  "Precio irreal",
];

const TOPIC_LABELS: Record<string, string> = {
  general: "Pregunta",
  anuncio: "Un anuncio",
  estafa: "Reportar estafa",
  cuenta: "Cuenta o datos",
  profesional: "Plan profesional",
  instagram: "Promoción en Instagram",
  alianzas: "Residencias y colivings",
};

const REPORT_LABELS = Object.fromEntries(REPORT_REASONS);

function fecha(iso: string) {
  return new Date(iso).toLocaleString("es-VE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function AdminPage() {
  return (
    <RequireAuth>
      <Admin />
    </RequireAuth>
  );
}

function Admin() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("anuncios");
  const [rooms, setRooms] = useState<AdminRoom[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, rep, msg] = await Promise.all([getRoomsForReview(), getReports(), getContactMessages()]);
      setRooms(r);
      setReports(rep);
      setMessages(msg);
    } catch {
      setError("No se pudo cargar el panel. Recarga la página.");
    }
  }, []);

  useEffect(() => {
    amIAdmin().then((ok) => {
      setAllowed(ok);
      if (ok) load();
    });
  }, [load]);

  if (allowed === null) return <p className="text-center text-sm text-muted py-20">Cargando…</p>;
  if (!allowed) return <p className="text-center text-sm text-ink/60 py-20">Esta página es solo para el equipo de Rumi.</p>;

  const pending = rooms.filter((r) => !r.rejected_reason);
  const rejected = rooms.filter((r) => r.rejected_reason);
  const openReports = reports.filter((r) => !r.resolved_at).length;
  const openMessages = messages.filter((m) => !m.handled_at).length;

  async function act(fn: () => Promise<void>) {
    setError("");
    try {
      await fn();
      await load();
    } catch {
      setError("No se pudo guardar el cambio. Intenta de nuevo.");
    }
  }

  const tabs: [Tab, string, number][] = [
    ["anuncios", "Anuncios", pending.length],
    ["denuncias", "Denuncias", openReports],
    ["mensajes", "Mensajes", openMessages],
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <h1 className="text-xl font-bold text-ink">Panel de Rumi</h1>

      <div className="flex gap-1 bg-rumi-soft p-1 rounded-lg">
        {tabs.map(([k, label, n]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`flex-1 text-xs sm:text-sm font-medium py-2 rounded-md transition-colors ${
              tab === k ? "bg-white text-ink shadow-sm" : "text-ink/50"
            }`}
          >
            {label}
            {n > 0 && <span className="ml-1 text-[11px] font-bold text-white bg-red-500 rounded-full px-1.5">{n}</span>}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {tab === "anuncios" && (
        <div className="space-y-4">
          {pending.length === 0 && <Empty icon={Inbox} text="No hay anuncios esperando revisión." />}
          {pending.map((r) => (
            <RoomReview
              key={r.id}
              room={r}
              onApprove={() => act(() => reviewRoom(r.id, true))}
              onReject={(reason) => act(() => reviewRoom(r.id, false, reason))}
            />
          ))}
          {rejected.length > 0 && (
            <details className="pt-2">
              <summary className="text-sm text-muted cursor-pointer">Rechazados ({rejected.length})</summary>
              <div className="space-y-2 mt-3">
                {rejected.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3">
                    <SafeImg src={r.photos[0]} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink truncate">{r.title}</p>
                      <p className="text-xs text-red-700 truncate">{r.rejected_reason}</p>
                    </div>
                    <button
                      onClick={() => act(() => reviewRoom(r.id, true))}
                      className="text-xs font-medium text-primary shrink-0"
                    >
                      Aprobar
                    </button>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}

      {tab === "denuncias" && (
        <div className="space-y-3">
          {reports.length === 0 && <Empty icon={Flag} text="No hay denuncias." />}
          {reports.map((rep) => (
            <div
              key={rep.id}
              className={`bg-white border rounded-xl p-3 space-y-2 ${rep.resolved_at ? "border-gray-100 opacity-60" : "border-red-100"}`}
            >
              <div className="flex items-start gap-3">
                <SafeImg src={rep.room?.photos?.[0]} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-red-700">{REPORT_LABELS[rep.reason] || rep.reason}</p>
                  <Link href={`/habitacion/${rep.room_id}`} target="_blank" className="text-sm text-ink hover:underline">
                    {rep.room?.title || "Anuncio borrado"}
                  </Link>
                  <p className="text-xs text-muted">{fecha(rep.created_at)}</p>
                </div>
              </div>
              {rep.comment && <p className="text-sm text-ink/80 whitespace-pre-line">{rep.comment}</p>}
              <div className="flex flex-wrap gap-3 pt-1">
                {rep.room?.approved && (
                  <button
                    onClick={() =>
                      act(async () => {
                        await reviewRoom(rep.room_id, false, "Retirado tras una denuncia");
                        await markDone("report", rep.id);
                      })
                    }
                    className="text-xs font-medium text-red-700"
                  >
                    Retirar anuncio
                  </button>
                )}
                <button
                  onClick={() => act(() => markDone("report", rep.id, !rep.resolved_at))}
                  className="text-xs font-medium text-primary"
                >
                  {rep.resolved_at ? "Volver a abrir" : "Marcar como revisada"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "mensajes" && (
        <div className="space-y-3">
          {messages.length === 0 && <Empty icon={Mail} text="No hay mensajes." />}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`bg-white border rounded-xl p-3 space-y-2 ${m.handled_at ? "border-gray-100 opacity-60" : "border-primary/20"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{m.name}</p>
                  <p className="text-xs text-muted truncate">{m.email}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] bg-rumi-soft text-primary px-2 py-0.5 rounded">
                    {TOPIC_LABELS[m.topic] || m.topic}
                  </span>
                  <p className="text-xs text-muted mt-1">{fecha(m.created_at)}</p>
                </div>
              </div>
              <p className="text-sm text-ink/80 whitespace-pre-line">{m.message}</p>
              <div className="flex gap-4 pt-1">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent("Rumi: respuesta a tu mensaje")}`}
                  className="text-xs font-medium text-primary"
                >
                  Responder por correo
                </a>
                <button
                  onClick={() => act(() => markDone("message", m.id, !m.handled_at))}
                  className="text-xs font-medium text-ink/60"
                >
                  {m.handled_at ? "Marcar como pendiente" : "Marcar como atendido"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Empty({ icon: Icon, text }: { icon: typeof Inbox; text: string }) {
  return (
    <div className="text-center py-12 text-ink/50">
      <Icon size={28} className="mx-auto mb-2 opacity-60" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

function RoomReview({
  room: r,
  onApprove,
  onReject,
}: {
  room: AdminRoom;
  onApprove: () => void;
  onReject: (reason: string) => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const photos = [...r.photos, ...(r.home_photos || [])];
  const features = FEATURES.filter((f) => r[f.key]);
  const phone = r.owner?.phone?.replace(/\D/g, "");

  return (
    <div className="bg-white border border-amber-200 rounded-xl p-4 space-y-3">
      {photos.length > 0 && (
        <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-1">
          {photos.map((src) => (
            <a key={src} href={src} target="_blank" rel="noreferrer" className="shrink-0">
              <SafeImg src={src} alt="" className="w-28 h-28 rounded-lg object-cover" />
            </a>
          ))}
        </div>
      )}

      <div>
        <p className="text-xs text-muted">
          {ROOM_TYPE_LABELS[r.room_type]} · {r.location_zone}, {r.location_city} · enviado {fecha(r.created_at)}
        </p>
        <p className="font-semibold text-ink">{r.title}</p>
        <p className="text-sm font-medium text-primary">${r.price}/mes</p>
      </div>

      <p className="text-sm text-ink/80 whitespace-pre-line">{r.description}</p>

      {features.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {features.map((f) => (
            <span key={f.key} className="text-[11px] bg-gray-50 text-ink/70 px-2 py-0.5 rounded">
              {f.label}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink/70">
        <span>
          Publica: {r.owner ? `${r.owner.name} ${r.owner.last_name}`.trim() || "Sin nombre" : "Sin perfil"}
        </span>
        {phone && (
          <a
            href={`https://wa.me/${phone}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-emerald-700 font-medium"
          >
            <WhatsAppIcon className="w-3.5 h-3.5" /> Escribirle
          </a>
        )}
        <Link href={`/habitacion/${r.id}`} target="_blank" className="inline-flex items-center gap-1 text-primary font-medium">
          <ExternalLink size={12} /> Ver ficha
        </Link>
      </div>

      {!rejecting ? (
        <div className="flex gap-2 pt-1">
          <button
            onClick={onApprove}
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-dark text-white text-sm font-medium py-2.5 rounded-lg"
          >
            <Check size={16} /> Aprobar y publicar
          </button>
          <button
            onClick={() => setRejecting(true)}
            className="inline-flex items-center justify-center gap-1.5 border border-gray-200 text-ink/70 text-sm font-medium px-4 py-2.5 rounded-lg"
          >
            <X size={16} /> Rechazar
          </button>
        </div>
      ) : (
        <div className="space-y-2 pt-1">
          <p className="text-sm font-medium text-ink">¿Por qué no se publica? (lo verá quien publica)</p>
          <div className="flex flex-wrap gap-1.5">
            {REJECT_REASONS.map((m) => (
              <button
                key={m}
                onClick={() => setReason(m)}
                className={`text-xs px-2.5 py-1 rounded-full border ${
                  reason === m ? "border-primary bg-rumi-soft text-primary" : "border-gray-200 text-ink/70"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="O escribe el motivo"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-base sm:text-sm"
          />
          <div className="flex gap-2">
            <button
              disabled={!reason.trim()}
              onClick={() => onReject(reason.trim())}
              className="flex-1 bg-red-600 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-40"
            >
              Rechazar anuncio
            </button>
            <button
              onClick={() => setRejecting(false)}
              className="inline-flex items-center gap-1 text-sm text-muted px-3"
            >
              <RotateCcw size={14} /> Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
