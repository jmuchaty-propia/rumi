"use client";

import { BUILDING_AMENITIES, FEATURES, FeatureKey, ROOM_TYPE_SHORT, Room, RoomType, STAY_OPTIONS } from "@/lib/types";
import { Chips, inputCls } from "./form-bits";

export interface Filters {
  state: string;
  zone: string;
  priceMin: string;
  priceMax: string;
  roomType: "" | RoomType;
  soy: "" | "chico" | "chica";
  occupation: "" | "estudiante" | "trabajador";
  smoker: boolean;
  pets: boolean;
  stay: string;
  features: FeatureKey[];
  amenities: string[];
  ownerDirect: boolean;
}

export const EMPTY_FILTERS: Filters = {
  state: "",
  zone: "",
  priceMin: "",
  priceMax: "",
  roomType: "",
  soy: "",
  occupation: "",
  smoker: false,
  pets: false,
  stay: "",
  features: [],
  amenities: [],
  ownerDirect: false,
};

export type Sort = "recientes" | "precio_asc" | "precio_desc" | "mudarse_asc";

export const SORT_LABELS: Record<Sort, string> = {
  recientes: "Más recientes",
  precio_asc: "Precio: menor a mayor",
  precio_desc: "Precio: mayor a menor",
  mudarse_asc: "Menos dinero para mudarte",
};

export function countActive(f: Filters) {
  return (
    [f.state, f.zone, f.priceMin || f.priceMax, f.roomType, f.soy, f.occupation, f.stay].filter(Boolean).length +
    [f.smoker, f.pets, f.ownerDirect].filter(Boolean).length +
    f.features.length +
    f.amenities.length
  );
}

export function matches(r: Room, f: Filters) {
  if (f.state && r.location_state !== f.state) return false;
  if (f.zone) {
    const q = norm(f.zone);
    const hay = norm([r.location_zone, r.location_city, r.location_state, r.title].join(" "));
    if (!hay.includes(q)) return false;
  }
  if (f.priceMin && r.price < Number(f.priceMin)) return false;
  if (f.priceMax && r.price > Number(f.priceMax)) return false;
  if (f.roomType && r.room_type !== f.roomType) return false;
  if (f.soy === "chico" && r.gender_pref === "solo_mujeres") return false;
  if (f.soy === "chica" && r.gender_pref === "solo_hombres") return false;
  if (f.occupation && r.allowed_occupations.length > 0 && !r.allowed_occupations.includes(f.occupation))
    return false;
  if (f.smoker && !r.smoking_allowed) return false;
  if (f.pets && !r.pets_allowed) return false;
  if (f.stay && r.min_stay_months && r.min_stay_months > Number(f.stay)) return false;
  if (f.ownerDirect && !r.owner_direct) return false;
  for (const k of f.features) if (!r[k]) return false;
  for (const k of f.amenities) if (!(r.building_amenities ?? []).includes(k)) return false;
  return true;
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink/80 py-1 cursor-pointer">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-primary" />
      {label}
    </label>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-4 border-b border-gray-100 last:border-0">
      <p className="text-sm font-semibold text-ink mb-2">{title}</p>
      {children}
    </div>
  );
}

/** Panel de filtros (columna en escritorio, hoja completa en móvil) */
export function FilterPanel({
  value,
  onChange,
  states,
}: {
  value: Filters;
  onChange: (f: Filters) => void;
  states: string[];
}) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: v });
  const toggleOne = <K extends "roomType" | "soy" | "occupation" | "stay">(k: K, v: Filters[K]) =>
    set(k, (value[k] === v ? "" : v) as Filters[K]);

  return (
    <div>
      <Group title="Ubicación">
        <select value={value.state} onChange={(e) => set("state", e.target.value)} className={inputCls}>
          <option value="">Todos los estados</option>
          {states.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          value={value.zone}
          onChange={(e) => set("zone", e.target.value)}
          placeholder="Ciudad, zona o urbanización"
          className={inputCls + " mt-2"}
        />
      </Group>

      <Group title="Precio por mes (USD)">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Mín."
            value={value.priceMin}
            onChange={(e) => set("priceMin", e.target.value)}
            className={inputCls}
          />
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Máx."
            value={value.priceMax}
            onChange={(e) => set("priceMax", e.target.value)}
            className={inputCls}
          />
        </div>
      </Group>

      <Group title="Tipo">
        <Chips
          options={ROOM_TYPE_SHORT}
          value={value.roomType}
          onChange={(v) => toggleOne("roomType", v)}
        />
      </Group>

      <Group title="Tú eres">
        <Chips
          options={[
            ["chico", "Chico"],
            ["chica", "Chica"],
          ]}
          value={value.soy}
          onChange={(v) => toggleOne("soy", v)}
        />
        <div className="mt-2">
          <Chips
            options={[
              ["estudiante", "Estudiante"],
              ["trabajador", "Trabajo"],
            ]}
            value={value.occupation}
            onChange={(v) => toggleOne("occupation", v)}
          />
        </div>
        <div className="mt-2">
          <Toggle label="Fumo" on={value.smoker} onChange={(v) => set("smoker", v)} />
          <Toggle label="Tengo mascota" on={value.pets} onChange={(v) => set("pets", v)} />
        </div>
        <p className="text-xs text-muted mt-1">Te mostramos solo las habitaciones donde encajas.</p>
      </Group>

      <Group title="Me quedo al menos">
        <Chips
          options={STAY_OPTIONS.map((o) => [String(o.v), o.label] as [string, string])}
          value={value.stay}
          onChange={(v) => toggleOne("stay", v)}
        />
      </Group>

      <Group title="Características">
        {FEATURES.map((f) => (
          <Toggle
            key={f.key}
            label={f.label}
            on={value.features.includes(f.key)}
            onChange={(on) =>
              set("features", on ? [...value.features, f.key] : value.features.filter((k) => k !== f.key))
            }
          />
        ))}
        <Toggle label="Dueño directo" on={value.ownerDirect} onChange={(v) => set("ownerDirect", v)} />
      </Group>

      <Group title="Edificio">
        {BUILDING_AMENITIES.filter((a) =>
          ["vigilancia", "conjunto_cerrado", "pozo", "tanque", "hidroneumatico", "ascensor", "gas_directo", "fibra"].includes(a.key)
        ).map((a) => (
          <Toggle
            key={a.key}
            label={a.label}
            on={value.amenities.includes(a.key)}
            onChange={(on) =>
              set("amenities", on ? [...value.amenities, a.key] : value.amenities.filter((k) => k !== a.key))
            }
          />
        ))}
      </Group>
    </div>
  );
}

/** Minúsculas y sin acentos, para buscar "merida" y encontrar "Mérida" */
export function norm(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
