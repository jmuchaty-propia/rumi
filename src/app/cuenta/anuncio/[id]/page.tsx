"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, Share2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { ReceivedApplication, getRoomApplications, getRoomById, setApplicationStatus } from "@/lib/queries";
import { RequestStatus, Room, conditionMismatches } from "@/lib/types";
import { ApplicationCard, StatusTabs } from "@/components/request-card";
import { RequireAuth } from "@/components/require-auth";

export default function AnuncioPostulacionesPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [apps, setApps] = useState<ReceivedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<RequestStatus>("pendiente");

  const load = useCallback(async () => {
    try {
      const r = await getRoomById(id);
      setRoom(r);
      if (r) setApps(await getRoomApplications(id));
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  async function change(appId: string, status: RequestStatus) {
    setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
    try {
      await setApplicationStatus(appId, status);
    } catch {
      load();
    }
  }

  if (loading) return <p className="text-center text-sm text-muted py-20">Cargando…</p>;
  if (!room || room.owner_id !== user?.id)
    return <p className="text-center text-sm text-ink/60 py-20">No encontramos este anuncio en tu cuenta.</p>;

  const counts = {
    pendiente: apps.filter((a) => a.status === "pendiente").length,
    aceptada: apps.filter((a) => a.status === "aceptada").length,
    rechazada: apps.filter((a) => a.status === "rechazada").length,
  };
  const visible = apps.filter((a) => a.status === tab && a.profile);
  const publicUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/habitacion/${room.id}`;
  const share = `https://wa.me/?text=${encodeURIComponent(
    `🏠 ${room.title} — $${room.price}/mes en ${room.location_zone}. Postúlate aquí: ${publicUrl}`
  )}`;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
      <Link href="/cuenta?tab=anuncios" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft size={16} /> Mis anuncios
      </Link>
      <div>
        <h1 className="text-xl font-bold text-ink leading-tight">{room.title}</h1>
        <p className="text-sm text-muted">
          ${room.price}/mes · {room.location_zone}, {room.location_city}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Link
          href={`/habitacion/${room.id}`}
          className="flex items-center justify-center gap-1.5 py-2 border border-gray-200 rounded-lg text-sm text-ink"
        >
          <Eye size={15} /> Ver anuncio
        </Link>
        {room.approved && room.is_active && (
          <a
            href={share}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 py-2 border border-gray-200 rounded-lg text-sm text-ink"
          >
            <Share2 size={15} /> Compartir
          </a>
        )}
      </div>

      <StatusTabs value={tab} onChange={setTab} counts={counts} />

      {visible.length === 0 ? (
        <p className="text-center text-sm text-ink/60 py-8">
          {tab === "pendiente" ? "No tienes postulaciones nuevas." : "Nada por aquí."}
        </p>
      ) : (
        <div className="space-y-3">
          {visible.map((a) => {
            const p = a.profile!;
            const phone = p.phone?.replace(/\D/g, "");
            const text = encodeURIComponent(
              `Hola ${p.name}, vi tu postulación en Rumi para "${room.title}". ¿Seguimos hablando?`
            );
            return (
              <ApplicationCard
                key={a.id}
                profile={p}
                message={a.message}
                status={a.status}
                mismatches={conditionMismatches(room, p)}
                whatsappUrl={phone ? `https://wa.me/${phone}?text=${text}` : null}
                onAccept={() => change(a.id, "aceptada")}
                onReject={() => change(a.id, "rechazada")}
                createdAt={a.created_at}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
