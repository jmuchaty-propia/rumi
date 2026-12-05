"use client";

import {
  AC_LABELS,
  BUILDING_AMENITIES,
  AcType,
  BED_LABELS,
  BedType,
  KITCHEN_LABELS,
  KitchenType,
  PUBLISHER_LABELS,
  PublisherType,
  ROOMMATES_GENDER_LABELS,
  RoommatesGender,
} from "@/lib/types";
import { Chips, Field, Section, inputCls } from "./form-bits";

export interface RoomSpecsValue {
  private_bathroom: boolean;
  bed_type: BedType | null;
  ac_type: AcType;
  home_size_m2: string;
  home_bedrooms: string;
  home_bathrooms: string;
  kitchen_type: KitchenType | null;
  kitchen_equipped: boolean;
  roommates: string;
  roommates_gender: RoommatesGender | null;
  owner_lives_in: boolean;
  couples_allowed: boolean;
  visits_allowed: boolean;
  age_min: string;
  age_max: string;
  publisher_type: PublisherType;
  agency_name: string;
  building_amenities: string[];
}

export const EMPTY_SPECS: RoomSpecsValue = {
  private_bathroom: false,
  bed_type: null,
  ac_type: "ninguno",
  home_size_m2: "",
  home_bedrooms: "",
  home_bathrooms: "",
  kitchen_type: null,
  kitchen_equipped: false,
  roommates: "",
  roommates_gender: null,
  owner_lives_in: false,
  couples_allowed: false,
  visits_allowed: true,
  age_min: "",
  age_max: "",
  publisher_type: "particular",
  agency_name: "",
  building_amenities: [],
};

const num = (v: string) => (v.trim() === "" ? null : Number(v));

/** Convierte el formulario en columnas de la tabla rooms */
export function specsToRoom(s: RoomSpecsValue) {
  return {
    private_bathroom: s.private_bathroom,
    bed_type: s.bed_type,
    ac_type: s.ac_type,
    has_ac: s.ac_type !== "ninguno",
    home_size_m2: num(s.home_size_m2),
    home_bedrooms: num(s.home_bedrooms),
    home_bathrooms: num(s.home_bathrooms),
    kitchen_type: s.kitchen_type,
    kitchen_equipped: s.kitchen_type !== "sin_cocina" && s.kitchen_equipped,
    roommates: num(s.roommates),
    roommates_gender: num(s.roommates) ? s.roommates_gender : null,
    owner_lives_in: s.owner_lives_in,
    couples_allowed: s.couples_allowed,
    visits_allowed: s.visits_allowed,
    age_min: num(s.age_min),
    age_max: num(s.age_max),
    publisher_type: s.publisher_type,
    agency_name: s.publisher_type === "particular" ? null : s.agency_name.trim() || null,
    building_amenities: s.building_amenities,
  };
}

const yn = (v: boolean) => (v ? "si" : "no");

function NumberInput({ value, onChange, placeholder, min, max }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  min?: number;
  max?: number;
}) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputCls}
    />
  );
}

export type SpecsPart = "room" | "home" | "amenities" | "people" | "rules" | "publisher";

export function RoomSpecsFields({
  value,
  onChange,
  roomType,
  parts,
}: {
  value: RoomSpecsValue;
  onChange: (v: RoomSpecsValue) => void;
  roomType: string;
  /** Qué bloques mostrar (por defecto todos) */
  parts?: SpecsPart[];
}) {
  const show = (k: SpecsPart) => !parts || parts.includes(k);
  const set = <K extends keyof RoomSpecsValue>(k: K, v: RoomSpecsValue[K]) => onChange({ ...value, [k]: v });

  return (
    <>
      {show("room") && (
      <Section title={roomType === "anexo" ? "El anexo" : roomType === "estudio" ? "El estudio" : "La habitación"}>
        <Field label="Baño">
          <Chips
            options={[
              ["si", "Baño privado"],
              ["no", "Baño compartido"],
            ]}
            value={yn(value.private_bathroom)}
            onChange={(v) => set("private_bathroom", v === "si")}
          />
        </Field>
        <Field label="Cama" optional>
          <Chips options={BED_LABELS} value={value.bed_type} onChange={(v) => set("bed_type", v)} />
        </Field>
        <Field label="Aire acondicionado">
          <Chips
            options={[
              ["ninguno", "No tiene"],
              ["individual", "En la habitación"],
              ["central", "Central"],
            ] as [AcType, string][]}
            value={value.ac_type}
            onChange={(v) => set("ac_type", v)}
          />
          <span className="sr-only">{AC_LABELS[value.ac_type]}</span>
        </Field>
      </Section>
      )}

      {show("home") && (
      <Section title="La vivienda">
        <div className="grid grid-cols-3 gap-3">
          <Field label="m²" optional>
            <NumberInput value={value.home_size_m2} onChange={(v) => set("home_size_m2", v)} placeholder="80" min={10} />
          </Field>
          <Field label="Habitaciones" optional>
            <NumberInput value={value.home_bedrooms} onChange={(v) => set("home_bedrooms", v)} placeholder="3" min={1} />
          </Field>
          <Field label="Baños" optional>
            <NumberInput value={value.home_bathrooms} onChange={(v) => set("home_bathrooms", v)} placeholder="2" min={0} />
          </Field>
        </div>
        <Field label="Cocina">
          <Chips options={KITCHEN_LABELS} value={value.kitchen_type} onChange={(v) => set("kitchen_type", v)} />
          {value.kitchen_type && value.kitchen_type !== "sin_cocina" && (
            <label className="flex items-center gap-2 text-sm text-ink/80 mt-2">
              <input
                type="checkbox"
                checked={value.kitchen_equipped}
                onChange={(e) => set("kitchen_equipped", e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              Equipada (nevera, microondas, utensilios)
            </label>
          )}
        </Field>
      </Section>
      )}

      {show("amenities") && (
      <Section title="Servicios del edificio o la casa">
        <p className="text-xs text-muted -mt-2">Lo primero que pregunta todo el mundo. Marca todo lo que aplique.</p>
        <div className="flex flex-wrap gap-2">
          {BUILDING_AMENITIES.map((a) => {
            const on = value.building_amenities.includes(a.key);
            return (
              <button
                key={a.key}
                type="button"
                onClick={() =>
                  set(
                    "building_amenities",
                    on ? value.building_amenities.filter((k) => k !== a.key) : [...value.building_amenities, a.key]
                  )
                }
                className={`px-3 py-2 rounded-lg border text-sm transition-colors ${
                  on ? "bg-primary/5 border-primary/40 text-primary font-medium" : "border-gray-200 text-ink/60 hover:border-gray-300"
                }`}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </Section>
      )}

      {show("people") && (
      <Section title="Quién vive en la casa">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Personas que viven hoy" hint="0 si la persona viviría sola">
            <NumberInput value={value.roommates} onChange={(v) => set("roommates", v)} placeholder="2" min={0} max={30} />
          </Field>
          {Number(value.roommates) > 0 && (
            <Field label="Son">
              <select
                value={value.roommates_gender ?? ""}
                onChange={(e) => set("roommates_gender", (e.target.value || null) as RoommatesGender | null)}
                className={inputCls}
              >
                <option value="">—</option>
                {Object.entries(ROOMMATES_GENDER_LABELS).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </div>
        <Field label="¿Vives en la casa?">
          <Chips
            options={[
              ["si", "Sí, vivo ahí"],
              ["no", "No vivo ahí"],
            ]}
            value={yn(value.owner_lives_in)}
            onChange={(v) => set("owner_lives_in", v === "si")}
          />
        </Field>
      </Section>
      )}

      {show("rules") && (
      <Section title="Normas y a quién buscas">
        <Field label="Parejas">
          <Chips
            options={[
              ["no", "No se admiten"],
              ["si", "Se admiten parejas"],
            ]}
            value={yn(value.couples_allowed)}
            onChange={(v) => set("couples_allowed", v === "si")}
          />
        </Field>
        <Field label="Visitas">
          <Chips
            options={[
              ["si", "Se permiten"],
              ["no", "Sin visitas"],
            ]}
            value={yn(value.visits_allowed)}
            onChange={(v) => set("visits_allowed", v === "si")}
          />
        </Field>
        <Field label="Edad de quien buscas" optional>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput value={value.age_min} onChange={(v) => set("age_min", v)} placeholder="Desde 18" min={18} max={99} />
            <NumberInput value={value.age_max} onChange={(v) => set("age_max", v)} placeholder="Hasta" min={18} max={99} />
          </div>
        </Field>
      </Section>
      )}

      {show("publisher") && (
      <Section title="Quién publica">
        <Chips options={PUBLISHER_LABELS} value={value.publisher_type} onChange={(v) => set("publisher_type", v)} />
        {value.publisher_type !== "particular" && (
          <Field label={value.publisher_type === "inmobiliaria" ? "Nombre de la inmobiliaria" : "Nombre de la residencia"}>
            <input
              required
              maxLength={120}
              value={value.agency_name}
              onChange={(e) => set("agency_name", e.target.value)}
              className={inputCls}
            />
          </Field>
        )}
        <p className="text-xs text-muted">
          En el anuncio se muestra tu nombre y tu foto de perfil para que sepan con quién hablan.
        </p>
      </Section>
      )}
    </>
  );
}
