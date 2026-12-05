"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bath,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  DoorOpen,
  Lock,
  MapPin,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { countRoomView, getRoomById } from "@/lib/queries";
import {
  AMENITY_LABEL,
  FEATURES,
  ROOM_TYPE_LABELS,
  Room,
  moveInCost,
  stayLabel,
} from "@/lib/types";
import { PhotoGallery } from "@/components/photo-gallery";
import { GoogleMapEmbed } from "@/components/google-map-embed";
import { RoomSpecs } from "@/components/room-specs";
import { OwnerCard } from "@/components/owner-card";
import { ReportButton } from "@/components/report-button";

export default function RoomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [moreText, setMoreText] = useState(false);

  useEffect(() => {
    getRoomById(id)
      .then((r) => {
        setRoom(r);
        if (r && !r.is_demo) countRoomView(r.id);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="max-w-lg mx-auto px-4 py-20 text-center text-sm text-muted">Cargando…</div>;
  }

  if (!room) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-ink/60">Este anuncio ya no está disponible.</p>
        <Link href="/habitaciones" className="text-primary text-sm font-medium hover:underline">
          Ver otras habitaciones
        </Link>
      </div>
    );
  }

  const hasMap = room.latitude != null && room.longitude != null;
  const place = [room.location_zone, room.location_city, room.location_state].filter(Boolean).join(", ");
  const independent = room.room_type === "anexo" || room.room_type === "estudio";

  const available =
    room.available_from && new Date(room.available_from) > new Date()
      ? new Date(room.available_from + "T12:00").toLocaleDateString("es-VE", { day: "numeric", month: "short" })
      : "Ya";

  const facts = [
    { icon: DoorOpen, label: "Tipo", value: ROOM_TYPE_LABELS[room.room_type] },
    {
      icon: Bath,
      label: "Baño",
      value: independent || room.private_bathroom ? "Privado" : "Compartido",
    },
    { icon: CalendarClock, label: "Estancia mínima", value: stayLabel(room.min_stay_months) },
    { icon: CalendarDays, label: "Disponible", value: available },
    {
      icon: Users,
      label: "Viven en la casa",
      value: room.roommates == null ? "—" : room.roommates === 0 ? "Nadie más" : `${room.roommates}`,
    },
    {
      icon: Check,
      label: "Amueblada",
      value: room.furnished ? "Sí" : "No",
    },
  ];

  const has = [
    ...FEATURES.filter((f) => f.key !== "private_bathroom" && f.key !== "furnished" && room[f.key]).map(
      (f) => f.label
    ),
    ...(room.building_amenities ?? []).map((k) => AMENITY_LABEL[k]).filter(Boolean),
  ];

  const rules = [
    { ok: room.smoking_allowed, yes: "Se puede fumar", no: "No fumar" },
    { ok: room.pets_allowed, yes: "Mascotas sí", no: "Sin mascotas" },
    { ok: room.couples_allowed, yes: "Parejas sí", no: "Sin parejas" },
    { ok: room.visits_allowed, yes: "Visitas sí", no: "Sin visitas" },
  ];

  const longText = room.description.length > 280;

  return (
    <div className="max-w-2xl mx-auto px-4 pt-4 pb-28 space-y-5">
      <Link
        href="/habitaciones"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors"
      >
        <ArrowLeft size={16} />
        Volver
      </Link>

      <PhotoGallery
        photos={[...room.photos, ...(room.home_photos ?? [])]}
        alt={room.title}
        mapSlide={
          hasMap ? (
            <GoogleMapEmbed lat={room.latitude!} lng={room.longitude!} exact={room.location_exact} />
          ) : undefined
        }
      />
      {room.is_demo && (
        <p className="text-xs text-center text-muted bg-gray-50 rounded-lg py-2">
          Este es un anuncio de ejemplo para mostrar cómo se ve Rumi.
        </p>
      )}

      {/* Precio, título y lugar */}
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-3xl font-extrabold text-ink">${room.price}</span>
          <span className="text-sm text-muted">/mes</span>
          {moveInCost(room) > 0 ? (
            <span className="ml-auto text-sm text-ink bg-rumi-soft rounded-full px-3 py-1">
              Para mudarte: <b className="text-primary">${moveInCost(room)}</b>
            </span>
          ) : (
            <span className="ml-auto text-sm font-semibold text-emerald-800 bg-emerald-50 rounded-full px-3 py-1">
              Sin depósito ni adelanto
            </span>
          )}
        </div>
        <h1 className="text-lg font-bold text-ink leading-snug">{room.title}</h1>
        <p className="text-sm text-muted inline-flex items-start gap-1">
          <MapPin size={15} className="shrink-0 mt-0.5" />
          {place}
        </p>
        <p className="text-xs text-muted">
          Publicado {daysAgo(room.created_at)}
          {room.views > 0 && ` · ${room.views} ${room.views === 1 ? "visita" : "visitas"}`}
          {room.verified && (
            <span className="inline-flex items-center gap-1 ml-2 text-primary font-medium">
              <ShieldCheck size={12} /> Verificado
            </span>
          )}
          {room.owner_direct && <span className="ml-2 text-accent font-medium">Dueño directo</span>}
        </p>
      </div>

      {/* Lo esencial de un vistazo */}
      <div className="grid grid-cols-3 gap-2">
        {facts.map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-3">
            <Icon size={18} className="text-primary" />
            <p className="text-[11px] text-muted mt-1.5 leading-tight">{label}</p>
            <p className="text-sm font-semibold text-ink leading-tight">{value}</p>
          </div>
        ))}
      </div>

      {/* Qué tiene */}
      {has.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-ink mb-2">Qué tiene</h2>
          <div className="flex flex-wrap gap-1.5">
            {has.map((t) => (
              <span key={t} className="text-xs text-ink/80 bg-gray-100 px-2.5 py-1 rounded-full">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Normas */}
      <div>
        <h2 className="text-base font-semibold text-ink mb-2">Normas</h2>
        <div className="flex flex-wrap gap-1.5">
          {rules.map((r) => (
            <span
              key={r.yes}
              className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${
                r.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
              }`}
            >
              {r.ok ? <Check size={12} /> : <X size={12} />}
              {r.ok ? r.yes : r.no}
            </span>
          ))}
        </div>
      </div>

      {/* Descripción */}
      <div>
        <h2 className="text-base font-semibold text-ink mb-1.5">Comentario del anunciante</h2>
        <p
          className={`text-sm text-ink/75 leading-relaxed whitespace-pre-line ${
            longText && !moreText ? "line-clamp-5" : ""
          }`}
        >
          {room.description}
        </p>
        {longText && (
          <button onClick={() => setMoreText(!moreText)} className="text-sm font-medium text-primary mt-1">
            {moreText ? "Ver menos" : "Leer más"}
          </button>
        )}
      </div>

      {/* Todo el detalle, plegado */}
      <details className="group bg-white border border-gray-100 rounded-xl">
        <summary className="list-none cursor-pointer px-4 py-3 flex items-center justify-between text-sm font-semibold text-ink">
          Ver todos los detalles
          <ChevronDown size={18} className="text-muted transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-2">
          <RoomSpecs room={room} hideMoveIn />
        </div>
      </details>

      {hasMap && !room.location_exact && (
        <p className="text-xs text-muted inline-flex items-center gap-1">
          <Lock size={12} />
          La ubicación del mapa es aproximada (unos 500 m). La dirección exacta te la dan por WhatsApp.
        </p>
      )}

      <OwnerCard room={room} />
      <div className="text-right -mt-2">
        <ReportButton roomId={room.id} />
      </div>

      {/* Barra fija para postularse */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-base font-bold text-ink leading-tight">
              ${room.price}
              <span className="text-xs font-normal text-muted">/mes</span>
            </p>
            <p className="text-[11px] text-muted truncate">Te escriben por WhatsApp si encajas</p>
          </div>
          <Link
            href={`/habitacion/${room.id}/postular`}
            className="ml-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-colors"
          >
            <Send size={17} />
            {room.is_demo ? "Ver cómo es" : "Postularme"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function daysAgo(iso: string) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (d <= 0) return "hoy";
  if (d === 1) return "ayer";
  if (d < 30) return `hace ${d} días`;
  const m = Math.floor(d / 30);
  return `hace ${m} ${m === 1 ? "mes" : "meses"}`;
}
