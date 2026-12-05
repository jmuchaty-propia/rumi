"use client";

import { useEffect, useMemo, useState } from "react";
import { Camera, User } from "lucide-react";
import {
  STATE_NAMES,
  GENDER_LABELS,
  LIFESTYLE_LABELS,
  OCCUPATION_LABELS,
  Profile,
  SCHEDULE_LABELS,
  STAY_OPTIONS,
  UNIVERSITIES,
} from "@/lib/types";

export const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-base sm:text-sm bg-white text-ink placeholder-muted/60 " +
  "focus:outline-none focus:ring-2 focus:ring-primary/30 mt-1";

export function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Record<T, string> | [T, string][];
  value: T | "" | T[] | null;
  onChange: (v: T) => void;
}) {
  const entries = Array.isArray(options) ? options : (Object.entries(options) as [T, string][]);
  const isOn = (k: T) => (Array.isArray(value) ? value.includes(k) : value === k);
  return (
    <div className="flex flex-wrap gap-2 mt-1">
      {entries.map(([k, label]) => (
        <button
          key={k}
          type="button"
          onClick={() => onChange(k)}
          className={`px-3 py-2 rounded-lg border text-sm transition-colors ${
            isOn(k)
              ? "bg-primary/5 border-primary/40 text-primary font-medium"
              : "border-gray-200 text-ink/60 hover:border-gray-300"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  hint,
  optional,
  children,
}: {
  label: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-ink">
        {label} {optional && <span className="text-muted font-normal">(opcional)</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  );
}

export function Section({ n, title, children }: { n?: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
        {n !== undefined && (
          <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">
            {n}
          </span>
        )}
        {title}
      </h2>
      {children}
    </section>
  );
}

export function AvatarPicker({
  file,
  existingUrl,
  onChange,
}: {
  file: File | null;
  existingUrl?: string | null;
  onChange: (f: File | null) => void;
}) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview]
  );
  const src = preview || existingUrl;
  return (
    <div className="flex items-center gap-4">
      <label className="relative w-20 h-20 rounded-full overflow-hidden bg-rumi-soft border-2 border-dashed border-primary/30 flex items-center justify-center cursor-pointer shrink-0">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="w-full h-full object-cover" />
        ) : (
          <User size={30} className="text-primary/40" />
        )}
        <span className="absolute bottom-0 inset-x-0 bg-primary/90 text-white flex justify-center py-0.5">
          <Camera size={12} />
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </label>
      <div>
        <p className="text-sm font-medium text-ink">Foto de perfil</p>
        <p className="text-xs text-muted">Los perfiles con foto reciben más respuestas. Que se vea tu cara.</p>
      </div>
    </div>
  );
}

const yesNo = (v: boolean | null) => (v === null ? "" : v ? "si" : "no");

/** Formulario completo del perfil de quien busca */
export function ProfileFields({ value, onChange }: { value: Profile; onChange: (p: Profile) => void }) {
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => onChange({ ...value, [k]: v });
  const uniInList = !value.university || UNIVERSITIES.includes(value.university);
  const [otherUni, setOtherUni] = useState(!uniInList);

  return (
    <div className="space-y-8">
      <Section title="Sobre ti">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nombre">
            <input
              required
              autoComplete="given-name"
              value={value.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputCls}
              placeholder="María"
            />
          </Field>
          <Field label="Apellido">
            <input
              required
              autoComplete="family-name"
              value={value.last_name}
              onChange={(e) => set("last_name", e.target.value)}
              className={inputCls}
              placeholder="González"
            />
          </Field>
        </div>
        <Field label="Edad">
          <input
            type="number"
            inputMode="numeric"
            min={18}
            max={99}
            value={value.age ?? ""}
            onChange={(e) => set("age", e.target.value ? Number(e.target.value) : null)}
            className={inputCls + " max-w-[8rem]"}
            placeholder="24"
          />
        </Field>
        <Field label="Eres">
          <Chips options={GENDER_LABELS} value={value.gender} onChange={(v) => set("gender", v)} />
        </Field>
        <Field label="WhatsApp (con código de país)" hint="🔒 No es público. Solo lo ve quien publica la habitación a la que te postulas.">
          <input
            type="tel"
            autoComplete="tel"
            value={value.phone ?? ""}
            onChange={(e) => set("phone", e.target.value)}
            className={inputCls}
            placeholder="+584141234567"
          />
        </Field>
      </Section>

      <Section title="A qué te dedicas">
        <Field label="Ocupación">
          <Chips
            options={OCCUPATION_LABELS}
            value={value.occupation_type}
            onChange={(v) => set("occupation_type", v)}
          />
        </Field>
        {value.occupation_type === "estudiante" && (
          <>
            <Field label="Universidad">
              <select
                value={otherUni ? "__otra" : value.university ?? ""}
                onChange={(e) => {
                  if (e.target.value === "__otra") {
                    setOtherUni(true);
                    set("university", "");
                  } else {
                    setOtherUni(false);
                    set("university", e.target.value);
                  }
                }}
                className={inputCls}
              >
                <option value="">Selecciona tu universidad</option>
                {UNIVERSITIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
                <option value="__otra">Otra…</option>
              </select>
              {otherUni && (
                <input
                  value={value.university ?? ""}
                  onChange={(e) => set("university", e.target.value)}
                  className={inputCls + " mt-2"}
                  placeholder="Nombre de tu universidad o instituto"
                />
              )}
            </Field>
            <Field label="Carrera" optional>
              <input
                value={value.career ?? ""}
                onChange={(e) => set("career", e.target.value)}
                className={inputCls}
                placeholder="Ej: Derecho, Ingeniería Civil"
              />
            </Field>
          </>
        )}
        {value.occupation_type && value.occupation_type !== "estudiante" && (
          <Field label={value.occupation_type === "trabajador" ? "¿En qué trabajas?" : "Cuéntanos"} optional>
            <input
              value={value.occupation ?? ""}
              onChange={(e) => set("occupation", e.target.value)}
              className={inputCls}
              placeholder={value.occupation_type === "trabajador" ? "Ej: Diseñadora, remoto" : ""}
            />
          </Field>
        )}
      </Section>

      <Section title="Cómo convives">
        <Field label="¿Fumas?">
          <Chips
            options={[
              ["no", "No fumo"],
              ["si", "Sí fumo"],
            ]}
            value={yesNo(value.smoker)}
            onChange={(v) => set("smoker", v === "si")}
          />
        </Field>
        <Field label="¿Tienes mascota?">
          <Chips
            options={[
              ["no", "No"],
              ["si", "Sí"],
            ]}
            value={yesNo(value.has_pets)}
            onChange={(v) => set("has_pets", v === "si")}
          />
        </Field>
        <Field label="Horario" optional>
          <Chips options={SCHEDULE_LABELS} value={value.schedule} onChange={(v) => set("schedule", v)} />
        </Field>
        <Field label="Estilo" optional>
          <Chips options={LIFESTYLE_LABELS} value={value.lifestyle} onChange={(v) => set("lifestyle", v)} />
        </Field>
      </Section>

      <Section title="Qué buscas">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Estado" optional>
            <select
              value={value.preferred_city ?? ""}
              onChange={(e) => set("preferred_city", e.target.value || null)}
              className={inputCls}
            >
              <option value="">Cualquiera</option>
              {STATE_NAMES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Presupuesto máx. (USD)" optional>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={value.budget_max ?? ""}
              onChange={(e) => set("budget_max", e.target.value ? Number(e.target.value) : null)}
              className={inputCls}
              placeholder="150"
            />
          </Field>
        </div>
        <Field label="¿Por cuánto tiempo?">
          <Chips
            options={STAY_OPTIONS.map((o) => [String(o.v), o.label] as [string, string])}
            value={value.stay_months ? String(value.stay_months) : ""}
            onChange={(v) => set("stay_months", Number(v))}
          />
        </Field>
        <Field label="¿Desde cuándo?" optional>
          <input
            type="date"
            value={value.move_in_date ?? ""}
            onChange={(e) => set("move_in_date", e.target.value || null)}
            className={inputCls}
          />
        </Field>
        <Field label="Preséntate" hint="Lo lee quien publica antes de escribirte. 2 o 3 frases bastan." optional>
          <textarea
            rows={4}
            value={value.bio}
            onChange={(e) => set("bio", e.target.value)}
            className={inputCls + " resize-none"}
            placeholder="Ej: Soy de Maturín, estudio en la UCAB. Tranquila, ordenada, me gusta cocinar…"
          />
        </Field>
      </Section>
    </div>
  );
}
