"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import { OwnerCard as Owner, getRoomOwner } from "@/lib/queries";
import { PUBLISHER_LABELS, Room } from "@/lib/types";
import { SafeImg } from "./ui";

/** Quién publica + consejos para no caer en estafas */
export function OwnerCard({ room }: { room: Room }) {
  const [owner, setOwner] = useState<Owner | null>(null);

  useEffect(() => {
    if (!room.is_demo && room.owner_id) getRoomOwner(room.id).then(setOwner);
  }, [room]);

  const since = owner
    ? new Date(owner.member_since).toLocaleDateString("es-VE", { month: "long", year: "numeric" })
    : null;

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-3">
        <SafeImg
          src={owner?.avatar_url}
          alt=""
          fallbackIcon={false}
          className="w-12 h-12 rounded-full object-cover shrink-0"
        />
        <div className="min-w-0">
          <p className="text-xs text-muted">
            Publicado por · {PUBLISHER_LABELS[room.publisher_type ?? "particular"]}
          </p>
          <p className="font-semibold text-ink">
            {room.publisher_type !== "particular" && room.agency_name
              ? room.agency_name
              : room.is_demo
              ? "Anuncio de ejemplo"
              : owner?.name?.trim() || "Anunciante de Rumi"}
          </p>
          {room.publisher_type !== "particular" && room.agency_name && owner?.name && (
            <p className="text-xs text-muted">Te atiende {owner.name.trim()}</p>
          )}
          {since && <p className="text-xs text-muted">En Rumi desde {since}</p>}
        </div>
      </div>

      <p className="flex items-start gap-2 text-sm text-ink/80">
        <ShieldCheck size={18} className="text-primary shrink-0 mt-0.5" />
        <span>
          <b>Anuncio revisado por Rumi.</b> Comprobamos cada anuncio antes de publicarlo y tratas directo con
          quien alquila, sin intermediarios ni comisiones.
        </span>
      </p>

      <details className="text-sm">
        <summary className="cursor-pointer text-ink/70 inline-flex items-center gap-1.5">
          <TriangleAlert size={15} className="text-amber-600" /> Cómo alquilar seguro
        </summary>
        <ul className="mt-2 ml-5 list-disc space-y-1 text-ink/70">
          <li>Visita la habitación antes de pagar nada.</li>
          <li>Desconfía si te piden depósito para “apartarla” sin verla.</li>
          <li>Pide recibo de cada pago y deja las condiciones por escrito.</li>
          <li>
            ¿Algo raro?{" "}
            <Link href="/contacto" className="text-primary underline">
              Repórtalo
            </Link>{" "}
            y lo revisamos.
          </li>
        </ul>
      </details>
    </div>
  );
}
