"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Handshake, MapPin, Search, ShieldCheck, UserCheck, Users, MessageCircle } from "lucide-react";
import { getRooms } from "@/lib/queries";
import { POPULAR_STATES, Room, STATE_NAMES } from "@/lib/types";
import { RoomCard } from "@/components/room-card";
import { SafeImg } from "@/components/ui";

export default function Home() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [state, setState] = useState("");
  const [zone, setZone] = useState("");

  useEffect(() => {
    getRooms().then(setRooms).catch(() => setRooms([]));
  }, []);

  const heroRooms = rooms.filter((r) => r.photos.length > 0).slice(0, 3);
  const latest = rooms.slice(0, 4);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (state) q.set("estado", state);
    if (zone.trim()) q.set("zona", zone.trim());
    const qs = q.toString();
    router.push(`/habitaciones${qs ? `?${qs}` : ""}`);
  }

  return (
    <div className="max-w-wide mx-auto px-4 py-6 space-y-14">
      {/* Hero */}
      <section className="grid gap-6 lg:grid-cols-2 lg:items-center pt-2 lg:py-8">
        <div className="space-y-5">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight leading-tight">
            Encuentra con quién vivir,{" "}
            <span className="text-primary">no solo dónde</span>
          </h1>
          <p className="text-muted text-base sm:text-lg">
            Ves quién alquila y quién vive en la casa, y quien publica ve tu perfil: edad, ocupación, horarios, si
            fumas. Habitaciones, anexos y estudios en toda Venezuela, con anuncios revisados uno a uno.
          </p>

          <form
            onSubmit={search}
            className="bg-white border border-gray-200 rounded-xl p-2 shadow-sm grid gap-2 sm:grid-cols-[11rem_1fr_auto]"
          >
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="px-3 py-2.5 text-sm rounded-lg bg-rumi-soft text-ink focus:outline-none"
              aria-label="Estado"
            >
              <option value="">Todos los estados</option>
              {STATE_NAMES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              placeholder="Ciudad o zona. Ej: Chacao, Naguanagua…"
              className="px-3 py-2.5 text-base sm:text-sm rounded-lg focus:outline-none"
            />
            <button className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-lg">
              <Search size={16} /> Buscar
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {POPULAR_STATES.map((c) => (
              <Link
                key={c}
                href={`/habitaciones?estado=${encodeURIComponent(c)}`}
                className="text-xs text-ink/70 bg-white border border-gray-200 hover:border-primary/40 hover:text-primary px-3 py-1.5 rounded-full"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 grid-rows-2 gap-2 h-56 sm:h-80">
          {[0, 1, 2].map((i) => {
            const r = heroRooms[i];
            return (
              <Link
                key={i}
                href={r ? `/habitacion/${r.id}` : "/habitaciones"}
                className={`relative overflow-hidden rounded-xl ${i === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                <SafeImg
                  src={r?.photos[0]}
                  alt={r?.title ?? "Habitación"}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                {r && (
                  <span className="absolute bottom-1.5 left-1.5 text-[11px] font-semibold bg-white/95 text-ink px-2 py-0.5 rounded-md">
                    ${r.price} · {r.location_zone}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Por qué Rumi */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-ink">Antes de mudarte, ya se conocen</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              icon: UserCheck,
              t: "Perfiles completos",
              d: "Edad, ocupación, universidad, horarios, si fuma o tiene mascota. Lo que importa para convivir.",
            },
            {
              icon: Users,
              t: "Sabes con quién vivirás",
              d: "Quién publica, si vive en la casa, cuántas personas viven y si son chicos o chicas.",
            },
            {
              icon: Handshake,
              t: "Encajas o no, desde el principio",
              d: "Cada anuncio dice a quién busca, y quien publica ve si cumples antes de escribirte.",
            },
            {
              icon: ShieldCheck,
              t: "Anuncios revisados",
              d: "Revisamos cada anuncio antes de publicarlo. Si algo no cuadra, no sale.",
            },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="bg-rumi-soft rounded-xl p-4">
              <Icon size={22} className="text-primary" />
              <p className="text-sm font-semibold text-ink mt-2">{t}</p>
              <p className="text-sm text-muted mt-0.5">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Últimas habitaciones */}
      {latest.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-xl font-bold text-ink">Recién publicadas</h2>
            <Link href="/habitaciones" className="text-sm text-primary font-medium">
              Ver todas →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((r) => (
              <RoomCard key={r.id} room={r} />
            ))}
          </div>
        </section>
      )}

      {/* Cómo funciona */}
      <section id="como-funciona" className="scroll-mt-20 grid gap-6 lg:grid-cols-2">
        <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink">Si buscas habitación</h2>
          <ol className="space-y-3">
            {[
              [Search, "Busca por zona", "Filtra por precio, baño privado, mascotas, anexos, estudios y más."],
              [UserCheck, "Arma tu perfil una vez", "Quién eres, si estudias o trabajas, tus horarios. Así quien publica te conoce."],
              [MessageCircle, "Postúlate y habla directo", "Si encajas, quien publica te escribe por WhatsApp."],
            ].map(([Icon, t, d], i) => {
              const I = Icon as typeof Search;
              return (
                <li key={i} className="flex gap-3">
                  <I size={20} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{t as string}</p>
                    <p className="text-sm text-muted">{d as string}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <Link href="/habitaciones" className="inline-block px-4 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg">
            Buscar habitación
          </Link>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink">Si alquilas una habitación o anexo</h2>
          <ol className="space-y-3">
            {[
              [Camera, "Publica gratis en 3 minutos", "Habitación o anexo: fotos, precio, depósito y tus condiciones."],
              [UserCheck, "Conoce a quien se postula", "Ves su perfil completo y si cumple lo que pides. Tú eliges a quién escribir."],
              [MapPin, "Tu número sigue siendo tuyo", "No se publica. Escribes solo a quien te interesa."],
            ].map(([Icon, t, d], i) => {
              const I = Icon as typeof Search;
              return (
                <li key={i} className="flex gap-3">
                  <I size={20} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{t as string}</p>
                    <p className="text-sm text-muted">{d as string}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <Link
            href="/publicar"
            className="inline-block px-4 py-2.5 border border-primary/30 text-primary text-sm font-semibold rounded-lg"
          >
            Publicar habitación
          </Link>
        </div>
      </section>
    </div>
  );
}
