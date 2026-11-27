"use client";

import { useState } from "react";
import { Check, Flag, X } from "lucide-react";
import { reportRoom } from "@/lib/queries";
import { REPORT_REASONS } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { Chips, inputCls } from "./form-bits";

/** Botón "Reportar anuncio" con su ventana */
export function ReportButton({ roomId }: { roomId: string }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) {
      setError("Elige un motivo.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await reportRoom({ room_id: roomId, reason, comment: comment.trim(), reporter_id: user?.id ?? null });
      setSent(true);
    } catch {
      setError("No se pudo enviar. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-red-600"
      >
        <Flag size={13} /> Reportar anuncio
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setOpen(false)}>
          <div
            className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-semibold text-ink">Reportar anuncio</p>
              <button onClick={() => setOpen(false)} aria-label="Cerrar">
                <X size={18} />
              </button>
            </div>
            {sent ? (
              <div className="text-center space-y-2 py-4">
                <Check size={28} className="text-primary mx-auto" />
                <p className="text-sm text-ink">Gracias. Lo revisamos y, si incumple las normas, lo retiramos.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <Chips options={REPORT_REASONS} value={reason} onChange={setReason} />
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Cuéntanos qué pasó (opcional)"
                  className={inputCls + " resize-none"}
                />
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button disabled={busy} className="w-full py-2.5 bg-ink text-white text-sm font-medium rounded-lg disabled:opacity-60">
                  {busy ? "Enviando…" : "Enviar reporte"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
