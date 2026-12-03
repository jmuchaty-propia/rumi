"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Clock, Eye, EyeOff, Instagram, LogOut, Plus, XCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  SentApplication,
  getMyRooms,
  getPendingCounts,
  getSentApplications,
  setRoomActive,
  updateProfile,
  uploadPhoto,
} from "@/lib/queries";
import { Profile, RequestStatus, Room, missingProfileFields, profileCompleteness } from "@/lib/types";
import { readNext } from "@/lib/next-param";
import { SITE } from "@/lib/site";
import { AvatarPicker, ProfileFields } from "@/components/form-bits";
import { RequireAuth } from "@/components/require-auth";
import { SafeImg } from "@/components/ui";

type Tab = "perfil" | "anuncios" | "postulaciones";

export default function CuentaPage() {
  return (
    <RequireAuth>
      <Cuenta />
    </RequireAuth>
  );
}

function Cuenta() {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("perfil");

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "anuncios" || t === "postulaciones" || t === "perfil") setTab(t);
  }, []);

  function go(t: Tab) {
    setTab(t);
    window.history.replaceState(null, "", `/cuenta?tab=${t}`);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Hola{profile?.name ? `, ${profile.name}` : ""}</h1>
          <p className="text-sm text-muted">{user?.email}</p>
        </div>
        <button
          onClick={() => signOut().then(() => router.push("/"))}
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
        >
          <LogOut size={15} /> Salir
        </button>
      </div>

      <div className="flex gap-1 bg-rumi-soft p-1 rounded-lg">
        {(
          [
            ["perfil", "Mi perfil"],
            ["postulaciones", "Mis postulaciones"],
            ["anuncios", "Mis anuncios"],
          ] as [Tab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => go(k)}
            className={`flex-1 text-xs sm:text-sm font-medium py-2 rounded-md transition-colors ${
              tab === k ? "bg-white text-ink shadow-sm" : "text-ink/50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "perfil" && <ProfileTab />}
      {tab === "postulaciones" && <SentTab />}
      {tab === "anuncios" && <RoomsTab />}
    </div>
  );
}

function ProfileTab() {
  const { profile, setProfile } = useAuth();
  const [draft, setDraft] = useState<Profile | null>(profile);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => setDraft(profile), [profile]);
  useEffect(() => {
    const n = readNext("");
    if (n) setNext(n);
  }, []);

  if (!draft) return <p className="text-sm text-muted">No pudimos cargar tu perfil. Recarga la página.</p>;

  const pct = profileCompleteness(draft);
  const missing = missingProfileFields(draft);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (draft.age !== null && (draft.age < 18 || draft.age > 99)) {
      setError("Debes tener 18 años o más.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const avatar_url = avatar ? await uploadPhoto(avatar, "avatars") : draft.avatar_url;
      const p = await updateProfile(draft.id, {
        ...draft,
        avatar_url,
        name: draft.name.trim(),
        last_name: draft.last_name.trim(),
        phone: draft.phone?.trim() || null,
        university: draft.occupation_type === "estudiante" ? draft.university?.trim() || null : null,
        career: draft.occupation_type === "estudiante" ? draft.career?.trim() || null : null,
        occupation: draft.occupation_type !== "estudiante" ? draft.occupation?.trim() || null : null,
      });
      setProfile(p);
      setAvatar(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      if (next && missingProfileFields(p).length === 0) window.location.href = next;
    } catch {
      setError("No se pudo guardar. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-ink">Perfil completo al {pct}%</span>
          {missing.length === 0 && (
            <span className="text-emerald-700 inline-flex items-center gap-1 text-xs">
              <Check size={14} /> Listo para postularte
            </span>
          )}
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
        {missing.length > 0 && (
          <p className="text-xs text-muted">Para postularte falta: {missing.join(", ")}.</p>
        )}
      </div>

      <AvatarPicker file={avatar} existingUrl={draft.avatar_url} onChange={setAvatar} />
      <ProfileFields value={draft} onChange={setDraft} />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="sticky bottom-4">
        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-medium rounded-xl shadow-lg disabled:opacity-60"
        >
          {saving ? "Guardando…" : saved ? "✓ Guardado" : next ? "Guardar y continuar" : "Guardar perfil"}
        </button>
      </div>
    </form>
  );
}

const STATUS_UI: Record<RequestStatus, { label: string; cls: string }> = {
  pendiente: { label: "Enviada", cls: "bg-gray-100 text-ink/70" },
  aceptada: { label: "Te contactarán por WhatsApp", cls: "bg-emerald-50 text-emerald-700" },
  rechazada: { label: "No seleccionada", cls: "bg-gray-50 text-muted" },
};

function SentTab() {
  const { user } = useAuth();
  const [apps, setApps] = useState<SentApplication[] | null>(null);

  useEffect(() => {
    if (user) getSentApplications(user.id).then(setApps).catch(() => setApps([]));
  }, [user]);

  if (!apps) return <p className="text-sm text-muted">Cargando…</p>;
  if (apps.length === 0)
    return (
      <div className="text-center py-10 space-y-2">
        <p className="text-ink/60">Todavía no te has postulado a ninguna habitación.</p>
        <Link href="/habitaciones" className="text-primary font-medium text-sm">
          Buscar habitación →
        </Link>
      </div>
    );

  return (
    <ul className="space-y-3">
      {apps.map((a) => (
        <li key={a.id}>
          <Link
            href={a.room ? `/habitacion/${a.room_id}` : "#"}
            className="flex gap-3 items-center bg-white border border-gray-100 rounded-xl p-3"
          >
            <SafeImg src={a.room?.photos[0]} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-ink truncate">{a.room?.title ?? "Anuncio no disponible"}</p>
              {a.room && (
                <p className="text-sm text-muted">
                  ${a.room.price}/mes · {a.room.location_zone}
                </p>
              )}
              <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded ${STATUS_UI[a.status].cls}`}>
                {STATUS_UI[a.status].label}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function RoomsTab() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!user) return;
    getMyRooms(user.id)
      .then(async (r) => {
        setRooms(r);
        setCounts(await getPendingCounts(r.map((x) => x.id)));
      })
      .catch(() => setRooms([]));
  }, [user]);

  async function toggle(r: Room) {
    setRooms((prev) => prev?.map((x) => (x.id === r.id ? { ...x, is_active: !r.is_active } : x)) ?? null);
    try {
      await setRoomActive(r.id, !r.is_active);
    } catch {
      setRooms((prev) => prev?.map((x) => (x.id === r.id ? r : x)) ?? null);
    }
  }

  if (!rooms) return <p className="text-sm text-muted">Cargando…</p>;
  const used = rooms.filter((r) => !r.is_demo).length;

  return (
    <div className="space-y-3">
      {used > 0 && (
        <p className="text-xs text-muted">
          {used} de {SITE.freeListings} anuncios gratis.{" "}
          {used >= SITE.freeListings && (
            <Link href="/contacto?tema=profesional" className="text-primary underline">
              ¿Publicas más? Pide el plan profesional
            </Link>
          )}
        </p>
      )}
      <Link
        href="/publicar"
        className="flex items-center justify-center gap-2 py-2.5 border border-dashed border-primary/40 text-primary text-sm font-medium rounded-xl"
      >
        <Plus size={16} /> Publicar una habitación
      </Link>
      {rooms.length === 0 && (
        <p className="text-center text-sm text-ink/60 py-6">Aún no has publicado ninguna habitación.</p>
      )}
      {rooms.map((r) => {
        const status = r.rejected_reason
          ? { label: "No publicado", cls: "bg-red-50 text-red-700", icon: XCircle }
          : !r.approved
          ? { label: "En revisión", cls: "bg-amber-50 text-amber-800", icon: Clock }
          : r.is_active
          ? { label: "Publicado", cls: "bg-emerald-50 text-emerald-700", icon: Eye }
          : { label: "Pausado", cls: "bg-gray-100 text-ink/60", icon: EyeOff };
        const n = counts[r.id] || 0;
        return (
          <div key={r.id} className="bg-white border border-gray-100 rounded-xl p-3 space-y-3">
            <Link href={`/cuenta/anuncio/${r.id}`} className="flex gap-3 items-center">
              <SafeImg src={r.photos[0]} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink truncate">{r.title}</p>
                <p className="text-sm text-muted">
                  ${r.price}/mes · {r.location_zone}
                </p>
                <span className={`inline-flex items-center gap-1 mt-1 text-xs px-2 py-0.5 rounded ${status.cls}`}>
                  <status.icon size={12} /> {status.label}
                </span>
              </div>
              <div className="text-right shrink-0">
                {n > 0 && (
                  <span className="block text-xs font-semibold text-white bg-primary rounded-full px-2 py-0.5 mb-1">
                    {n} nueva{n !== 1 && "s"}
                  </span>
                )}
                <ChevronRight size={18} className="text-muted ml-auto" />
              </div>
            </Link>
            {r.rejected_reason && (
              <p className="text-xs text-red-700">
                Motivo: {r.rejected_reason}. Si crees que es un error,{" "}
                <Link href="/contacto" className="underline">
                  escríbenos
                </Link>
                .
              </p>
            )}
            {!r.approved && !r.rejected_reason && (
              <p className="text-xs text-muted">
                Revisamos cada anuncio antes de publicarlo para evitar estafas. Suele tardar menos de 24 horas.
              </p>
            )}
            {r.approved && (
              <div className="flex items-center justify-between gap-3">
                <button onClick={() => toggle(r)} className="text-xs text-muted hover:text-ink">
                  {r.is_active ? "Pausar anuncio" : "Volver a publicar"}
                </button>
                {r.is_active && (
                  <Link
                    href={`/contacto?tema=instagram&anuncio=${r.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary"
                  >
                    <Instagram size={13} /> Promocionar en Instagram
                  </Link>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
