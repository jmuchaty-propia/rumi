"use client";

import { useState } from "react";
import { ArrowLeft, Check, ChevronDown, Clock, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { createRoom, uploadPhoto } from "@/lib/queries";
import { draftListing } from "@/lib/ai-draft";
import { FEATURES, STATES, STATE_NAMES, GenderPref, ROOM_TYPE_HINTS, RoomType, OccupationType, STAY_OPTIONS, moveInCost } from "@/lib/types";
import { Chips, Section } from "@/components/form-bits";
import { useAuth } from "@/lib/auth";
import { RequireAuth } from "@/components/require-auth";
import { SITE } from "@/lib/site";
import { EMPTY_SPECS, RoomSpecsFields, specsToRoom } from "@/components/room-specs-form";
import { PhotoPicker } from "@/components/photo-picker";
import { LocationPicker, PickedLocation, approximate } from "@/components/location-picker";

const MAX_PHOTOS = 5;

function Stepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const btn =
    "w-9 h-9 rounded-lg border border-gray-200 text-lg text-ink/70 hover:border-primary/40 disabled:opacity-30";
  return (
    <div>
      <label className="text-sm font-medium text-ink">{label}</label>
      <div className="flex items-center gap-3 mt-1">
        <button type="button" className={btn} disabled={value <= 0} onClick={() => onChange(value - 1)}>
          −
        </button>
        <span className="w-6 text-center font-semibold text-ink">{value}</span>
        <button type="button" className={btn} disabled={value >= 6} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

export default function PublicarPage() {
  return (
    <RequireAuth>
      <Publicar />
    </RequireAuth>
  );
}

function Publicar() {
  const { user } = useAuth();
  const [published, setPublished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [roomPhotos, setRoomPhotos] = useState<File[]>([]);
  const [homePhotos, setHomePhotos] = useState<File[]>([]);
  const [location, setLocation] = useState<PickedLocation | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    location_state: "",
    location_city: "",
    location_zone: "",
    room_type: "privada",
    gender_pref: "cualquiera",
    owner_direct: false,
    private_bathroom: false,
    furnished: false,
    has_washer: false,
    has_parking: false,
    has_planta: false,
    has_agua: false,
    has_wifi: false,
    has_ac: false,
    accepts_crypto: false,
    includes_services: false,
  });
  // Condiciones
  const [noSmokers, setNoSmokers] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [occupations, setOccupations] = useState<OccupationType[]>([]);
  const [minStay, setMinStay] = useState("3");
  const [deposit, setDeposit] = useState(1);
  const [advance, setAdvance] = useState(1);
  const [specs, setSpecs] = useState(EMPTY_SPECS);
  // Redactar con IA
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  // Pasos del asistente
  const [step, setStep] = useState(0);

  async function writeWithAi() {
    if (form.title.trim() || form.description.trim().length > 200) {
      if (!confirm("La IA va a reemplazar el título y la descripción que escribiste. ¿Seguimos?")) return;
    }
    setAiLoading(true);
    setAiError("");
    try {
      const draft = await draftListing(
        { form, specs, noSmokers, petsAllowed, occupations, minStay, deposit, advance },
        form.description,
      );
      setForm((prev) => ({ ...prev, title: draft.title, description: draft.description }));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "No se pudo redactar ahora.");
    } finally {
      setAiLoading(false);
    }
  }

  const inputCls =
    "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-base sm:text-sm bg-white text-ink placeholder-muted/60 " +
    "focus:outline-none focus:ring-2 focus:ring-primary/30 mt-1";

  function update(key: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const STEPS = ["Lo básico", "Fotos y ubicación", "Cómo es", "A quién buscas"];

  /** Devuelve el error del paso, o "" si se puede seguir */
  function stepError(i: number): string {
    if (i === 0) {
      if (!form.location_state) return "Elige el estado.";
      if (!form.location_city.trim()) return "Escribe la ciudad.";
      if (!form.location_zone.trim()) return "Escribe la zona o urbanización.";
      if (!(Number(form.price) > 0)) return "Escribe el precio mensual.";
    }
    if (i === 1) {
      if (roomPhotos.length === 0) return "Agrega al menos una foto: los anuncios con fotos reciben muchos más mensajes.";
      if (!location) return "Marca la ubicación en el mapa (puede ser aproximada).";
    }
    if (i === 3) {
      const ageMin = Number(specs.age_min) || null;
      const ageMax = Number(specs.age_max) || null;
      if (ageMin && ageMax && ageMin > ageMax) return "Revisa la edad: el mínimo es mayor que el máximo.";
      if (!form.title.trim()) return "Escribe un título (o usa el botón de IA).";
      if (!form.description.trim()) return "Escribe una descripción (o usa el botón de IA).";
    }
    return "";
  }

  function next() {
    const err = stepError(step);
    setError(err);
    if (err) return;
    setStep(step + 1);
    window.scrollTo(0, 0);
  }

  function back() {
    setError("");
    setStep(step - 1);
    window.scrollTo(0, 0);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (step < STEPS.length - 1) {
      next();
      return;
    }
    for (let i = 0; i < STEPS.length; i++) {
      const err = stepError(i);
      if (err) {
        setError(err);
        setStep(i);
        return;
      }
    }
    if (roomPhotos.length === 0) {
      setError("Agrega al menos una foto de la habitación — los anuncios con fotos reciben muchos más mensajes.");
      return;
    }
    const ageMin = Number(specs.age_min) || null;
    const ageMax = Number(specs.age_max) || null;
    if (ageMin && ageMax && ageMin > ageMax) {
      setError("Revisa la edad: el mínimo es mayor que el máximo.");
      return;
    }
    if (!location) {
      setError("Marca la ubicación en el mapa (puede ser aproximada).");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const total = roomPhotos.length + homePhotos.length;
      let done = 0;
      const tick = () => setProgress(`Subiendo fotos ${++done}/${total}…`);
      const upload = (f: File, folder: "rooms" | "homes") =>
        uploadPhoto(f, folder).then((url) => (tick(), url));

      const [roomUrls, homeUrls] = await Promise.all([
        Promise.all(roomPhotos.map((f) => upload(f, "rooms"))),
        Promise.all(homePhotos.map((f) => upload(f, "homes"))),
      ]);
      setProgress("Publicando…");

      // Si es aproximada, solo se guarda el punto redondeado
      const coords = location.exact
        ? { lat: location.lat, lng: location.lng }
        : approximate(location.lat, location.lng);

      await createRoom(
        {
        ...form,
        ...specsToRoom(specs),
        price: Number(form.price),
        currency: "USD",
        room_type: form.room_type as RoomType,
        gender_pref: form.gender_pref as GenderPref,
        available_from: null,
        photos: roomUrls,
        home_photos: homeUrls,
        latitude: coords.lat,
        longitude: coords.lng,
        location_exact: location.exact,
        smoking_allowed: !noSmokers,
        pets_allowed: petsAllowed,
        allowed_occupations: occupations,
        min_stay_months: Number(minStay) || null,
        deposit_months: deposit,
        advance_months: advance,
        },
        user.id
      );
      setPublished(true);
      window.scrollTo(0, 0);
    } catch (err) {
      if (String((err as { message?: string })?.message ?? "").includes("limite_anuncios")) {
        setError(
          `Ya tienes ${SITE.freeListings} anuncios gratis. Para publicar más, pide el plan profesional en Contacto (tema “Plan profesional”).`
        );
      } else {
        setError("No se pudo publicar. Revisa tu conexión e intenta de nuevo.");
      }
    } finally {
      setSubmitting(false);
      setProgress("");
    }
  }

  if (published) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 bg-primary-light rounded-full flex items-center justify-center mx-auto">
          <Clock size={28} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-ink">Recibimos tu anuncio</h1>
        <p className="text-muted text-sm">
          Lo revisamos antes de publicarlo para evitar estafas. Suele tardar menos de 24 horas. Cuando esté
          publicado, las personas interesadas se postularán con su perfil y las verás en tu cuenta.
        </p>
        <Link
          href="/cuenta?tab=anuncios"
          className="inline-block px-5 py-2.5 bg-primary text-white text-sm font-medium rounded-lg"
        >
          Ir a mis anuncios
        </Link>
      </div>
    );
  }

  const cities = STATES.find((st) => st.name === form.location_state)?.cities ?? [];
  const isLast = step === STEPS.length - 1;

  const featureGrid = (
    <div>
      <label className="text-sm font-medium text-ink mb-2 block">¿Qué incluye?</label>
      <div className="grid grid-cols-2 gap-2">
        {[
          ...FEATURES.filter((f) => f.key !== "private_bathroom" && f.key !== "has_ac"),
          { key: "owner_direct", label: "Soy el dueño" },
        ].map(({ key, label }) => {
          const on = form[key as keyof typeof form] as boolean;
          return (
            <label
              key={key}
              className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                on ? "bg-primary/5 border-primary/30 text-primary" : "border-gray-200 text-ink/60 hover:border-gray-300"
              }`}
            >
              <input type="checkbox" checked={on} onChange={(e) => update(key, e.target.checked)} className="sr-only" />
              <div
                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                  on ? "bg-primary border-primary" : "border-gray-300"
                }`}
              >
                {on && <Check size={10} className="text-white" />}
              </div>
              {label}
            </label>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors">
        <ArrowLeft size={16} />
        Volver
      </Link>

      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Publicar gratis</h1>
          <p className="text-sm text-muted mt-1">
            Paso {step + 1} de {STEPS.length}: <b className="text-ink">{STEPS[step]}</b>
          </p>
        </div>
        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-gray-200"}`} />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {step === 0 && (
          <Section title="¿Qué alquilas y dónde?">
            <div>
              <label className="text-sm font-medium text-ink">Tipo</label>
              <Chips
                options={[
                  ["privada", "Habitación"],
                  ["anexo", "Anexo"],
                  ["estudio", "Estudio"],
                ]}
                value={form.room_type}
                onChange={(v) => update("room_type", v)}
              />
              <p className="text-xs text-muted mt-1">{ROOM_TYPE_HINTS[form.room_type as RoomType]}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-ink">Estado</label>
              <select
                value={form.location_state}
                onChange={(e) => {
                  update("location_state", e.target.value);
                  update("location_city", "");
                }}
                className={inputCls}
              >
                <option value="">Seleccionar</option>
                {STATE_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-ink">Ciudad</label>
                <input
                  type="text"
                  list="rumi-cities"
                  placeholder={cities[0] ?? "Ej: Valencia"}
                  value={form.location_city}
                  onChange={(e) => update("location_city", e.target.value)}
                  className={inputCls}
                />
                <datalist id="rumi-cities">
                  {cities.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="text-sm font-medium text-ink">Zona / Urb.</label>
                <input
                  type="text"
                  placeholder="Ej: Chacao"
                  value={form.location_zone}
                  onChange={(e) => update("location_zone", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-ink">Precio por mes (USD)</label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                placeholder="150"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Stepper label="Meses de depósito" value={deposit} onChange={setDeposit} />
              <Stepper label="Meses adelantados" value={advance} onChange={setAdvance} />
            </div>
            {Number(form.price) > 0 && deposit + advance === 0 && (
              <p className="text-sm font-medium text-emerald-800 bg-emerald-50 rounded-lg px-3 py-2">
                Sin depósito ni adelanto: se mostrará como ventaja en tu anuncio.
              </p>
            )}
            {Number(form.price) > 0 && deposit + advance > 0 && (
              <p className="text-sm text-ink bg-rumi-soft rounded-lg px-3 py-2">
                Para mudarse:{" "}
                <span className="font-bold text-primary">
                  ${moveInCost({ price: Number(form.price), deposit_months: deposit, advance_months: advance })}
                </span>
              </p>
            )}
          </Section>
        )}

        {step === 1 && (
          <>
            <Section title="Fotos">
              <PhotoPicker
                label="La habitación"
                hint="Con buena luz natural. La primera será la portada."
                files={roomPhotos}
                onChange={setRoomPhotos}
                max={MAX_PHOTOS}
                required
              />
              <PhotoPicker
                label="La casa / áreas comunes (opcional)"
                hint="Sala, cocina, baño, fachada… Genera confianza."
                files={homePhotos}
                onChange={setHomePhotos}
                max={MAX_PHOTOS}
              />
            </Section>
            <Section title="Ubicación">
              <LocationPicker state={form.location_state} value={location} onChange={setLocation} />
            </Section>
          </>
        )}

        {step === 2 && (
          <>
            <RoomSpecsFields value={specs} onChange={setSpecs} roomType={form.room_type} parts={["room"]} />
            {featureGrid}
            <RoomSpecsFields value={specs} onChange={setSpecs} roomType={form.room_type} parts={["amenities"]} />
            <details className="group border border-gray-200 rounded-xl">
              <summary className="list-none cursor-pointer px-4 py-3 flex items-center justify-between text-sm font-semibold text-ink">
                Más detalles (opcional)
                <ChevronDown size={18} className="text-muted transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-4 pb-4 space-y-8">
                <RoomSpecsFields
                  value={specs}
                  onChange={setSpecs}
                  roomType={form.room_type}
                  parts={["home", "people", "publisher"]}
                />
              </div>
            </details>
          </>
        )}

        {step === 3 && (
          <>
            <Section title="¿A quién buscas?">
              <p className="text-xs text-muted -mt-2">Se muestran en el anuncio y verás si cada postulante las cumple.</p>
              <div>
                <label className="text-sm font-medium text-ink">Para</label>
                <Chips
                  options={[
                    ["cualquiera", "Cualquiera"],
                    ["solo_mujeres", "Solo chicas"],
                    ["solo_hombres", "Solo chicos"],
                  ]}
                  value={form.gender_pref}
                  onChange={(v) => update("gender_pref", v)}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-ink">Ocupación</label>
                <Chips
                  options={[
                    ["estudiante", "Solo estudiantes"],
                    ["trabajador", "Solo trabajadores"],
                  ]}
                  value={occupations}
                  onChange={(v) => setOccupations((prev) => (prev.includes(v) ? [] : [v as OccupationType]))}
                />
                <p className="text-xs text-muted mt-1">Sin seleccionar = cualquiera</p>
              </div>
              <div>
                <label className="text-sm font-medium text-ink">Estancia mínima</label>
                <Chips
                  options={STAY_OPTIONS.map((o) => [String(o.v), o.label] as [string, string])}
                  value={minStay}
                  onChange={setMinStay}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-ink">Fumar</label>
                  <Chips
                    options={[
                      ["no", "No"],
                      ["si", "Sí"],
                    ]}
                    value={noSmokers ? "no" : "si"}
                    onChange={(v) => setNoSmokers(v === "no")}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-ink">Mascotas</label>
                  <Chips
                    options={[
                      ["no", "No"],
                      ["si", "Sí"],
                    ]}
                    value={petsAllowed ? "si" : "no"}
                    onChange={(v) => setPetsAllowed(v === "si")}
                  />
                </div>
              </div>
            </Section>
            <RoomSpecsFields value={specs} onChange={setSpecs} roomType={form.room_type} parts={["rules"]} />

            <Section title="Título y descripción">
              <div className="rounded-lg bg-rumi-soft/60 p-3">
                <button
                  type="button"
                  onClick={writeWithAi}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark disabled:opacity-60"
                >
                  {aiLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  {aiLoading ? "Escribiendo…" : "Escribirlos con IA"}
                </button>
                <p className="text-xs text-ink/60 mt-1">
                  Usa todo lo que marcaste. Si quieres, escribe antes unas notas en la descripción. Revisa el texto antes
                  de publicar.
                </p>
                {aiError && <p className="text-xs text-red-600 mt-1">{aiError}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-ink">Título</label>
                <input
                  type="text"
                  placeholder="Ej: Habitación amueblada en Chacao"
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-ink">Descripción</label>
                <textarea
                  rows={5}
                  placeholder="La habitación, la casa, quién vive ahí, la zona…"
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  className={inputCls + " resize-none"}
                />
              </div>
            </Section>
          </>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={back}
              disabled={submitting}
              className="px-5 py-3 border border-gray-200 text-ink font-medium rounded-lg"
            >
              Atrás
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-3 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg transition-colors disabled:opacity-60"
          >
            {isLast ? (submitting ? progress || "Publicando…" : "Publicar gratis") : "Siguiente"}
          </button>
        </div>
      </form>
    </div>
  );
}
