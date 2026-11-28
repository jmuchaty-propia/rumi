"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Check, Pencil } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { applyToRoom, getMyApplicationFor, getRoomById } from "@/lib/queries";
import { Room, conditionMismatches, missingProfileFields } from "@/lib/types";
import { inputCls } from "@/components/form-bits";
import { RoomConditions } from "@/components/conditions";
import { ProfileSummary } from "@/components/profile-summary";
import { RequireAuth } from "@/components/require-auth";
import { SafeImg } from "@/components/ui";

export default function PostularPage() {
  return (
    <RequireAuth>
      <Postular />
    </RequireAuth>
  );
}

function Postular() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [already, setAlready] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([getRoomById(id), getMyApplicationFor(id, user.id)])
      .then(([r, a]) => {
        setRoom(r);
        setAlready(!!a);
      })
      .finally(() => setLoading(false));
  }, [id, user]);

  if (loading || !profile) return <p className="text-center text-sm text-muted py-20">Cargando…</p>;
  if (!room) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-ink/60">Esta habitación ya no está disponible.</p>
        <Link href="/habitaciones" className="text-primary text-sm font-medium hover:underline">
          Ver otras habitaciones
        </Link>
      </div>
    );
  }

  const missing = missingProfileFields(profile);
  const mismatches = conditionMismatches(room, profile);
  const isOwn = room.owner_id === user?.id;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!room || !user) return;
    setSubmitting(true);
    setError("");
    try {
      await applyToRoom({
        room_id: room.id,
        applicant_id: user.id,
        message: message.trim(),
        move_in_date: profile?.move_in_date ?? null,
      });
      setSent(true);
    } catch (err) {
      if ((err as Error).message === "ya_postulado") setAlready(true);
      else setError("No se pudo enviar. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent || already) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 bg-primary-light rounded-full flex items-center justify-center mx-auto">
          <Check size={28} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-ink">{sent ? "Postulación enviada" : "Ya te postulaste"}</h1>
        <p className="text-muted text-sm">
          Quien publica <b>{room.title}</b> verá tu perfil. Si le interesa, te escribirá por WhatsApp. Puedes
          seguir el estado en tu cuenta.
        </p>
        <div className="flex justify-center gap-4 text-sm font-medium">
          <Link href="/cuenta?tab=postulaciones" className="text-primary hover:underline">
            Mis postulaciones
          </Link>
          <Link href="/habitaciones" className="text-primary hover:underline">
            Ver más habitaciones
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <Link
        href={`/habitacion/${room.id}`}
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> Volver al anuncio
      </Link>

      <div className="flex gap-3 items-center">
        <SafeImg src={room.photos[0]} alt={room.title} className="w-16 h-16 rounded-lg object-cover shrink-0" />
        <div className="min-w-0">
          <p className="text-xs text-muted">Postularte a</p>
          <h1 className="font-bold text-ink leading-tight truncate">{room.title}</h1>
          <p className="text-sm text-primary font-semibold">${room.price}/mes</p>
        </div>
      </div>

      <details className="bg-white border border-gray-100 rounded-xl p-4">
        <summary className="text-sm font-semibold text-ink cursor-pointer">Condiciones del anuncio</summary>
        <div className="mt-3">
          <RoomConditions room={room} />
        </div>
      </details>

      {room.is_demo ? (
        <p className="text-sm text-center text-muted bg-gray-50 rounded-lg py-3">
          Este es un anuncio de ejemplo: no recibe postulaciones.
        </p>
      ) : isOwn ? (
        <p className="text-sm text-center text-muted bg-gray-50 rounded-lg py-3">Este anuncio es tuyo.</p>
      ) : missing.length > 0 ? (
        <div className="bg-rumi-soft border border-primary/20 rounded-xl p-4 space-y-3">
          <p className="text-sm font-semibold text-ink">Completa tu perfil para postularte</p>
          <p className="text-sm text-muted">Falta: {missing.join(", ")}.</p>
          <Link
            href={`/cuenta?tab=perfil&next=${encodeURIComponent(`/habitacion/${room.id}/postular`)}`}
            className="block text-center py-2.5 bg-primary text-white text-sm font-medium rounded-lg"
          >
            Completar perfil
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-muted uppercase tracking-wide">Así te verá quien publica</p>
              <Link
                href={`/cuenta?tab=perfil&next=${encodeURIComponent(`/habitacion/${room.id}/postular`)}`}
                className="inline-flex items-center gap-1 text-xs text-primary"
              >
                <Pencil size={12} /> Editar
              </Link>
            </div>
            <ProfileSummary p={profile} />
          </div>

          <div>
            <label className="text-sm font-medium text-ink">Mensaje para quien publica</label>
            <textarea
              rows={3}
              required
              maxLength={1000}
              placeholder="Por qué te interesa esta habitación, cuándo podrías mudarte…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={inputCls + " resize-none"}
            />
          </div>

          {mismatches.length > 0 && (
            <div className="flex gap-2 text-sm bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-3">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">No cumples algunas condiciones:</p>
                <p>{mismatches.join(" · ")}</p>
                <p className="text-xs mt-1">Puedes enviarla igual, pero es probable que la descarten.</p>
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}
          <p className="text-xs text-muted">
            Tu WhatsApp solo lo verá quien publica esta habitación.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg disabled:opacity-60"
          >
            {submitting ? "Enviando…" : "Enviar postulación"}
          </button>
        </form>
      )}
    </div>
  );
}
