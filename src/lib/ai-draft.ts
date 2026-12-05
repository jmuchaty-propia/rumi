import { supabase } from "./supabase";
import {
  AC_LABELS,
  BED_LABELS,
  BUILDING_AMENITIES,
  FEATURES,
  KITCHEN_LABELS,
  OCCUPATION_LABELS,
  OccupationType,
  ROOM_TYPE_LABELS,
  ROOMMATES_GENDER_LABELS,
  RoomType,
} from "./types";
import type { RoomSpecsValue } from "@/components/room-specs-form";

/** Lo que el formulario de publicar ya sabe del anuncio */
export interface DraftInput {
  form: Record<string, string | boolean>;
  specs: RoomSpecsValue;
  noSmokers: boolean;
  petsAllowed: boolean;
  occupations: OccupationType[];
  minStay: string;
  deposit: number;
  advance: number;
}

const GENDER_PREF_TEXT: Record<string, string> = {
  solo_mujeres: "Solo mujeres",
  solo_hombres: "Solo hombres",
};

/** Convierte el formulario en frases cortas para la IA (solo lo que está rellenado) */
export function listingFacts(d: DraftInput): string[] {
  const { form, specs } = d;
  const out: string[] = [];
  const s = (k: string) => (typeof form[k] === "string" ? (form[k] as string).trim() : "");

  out.push(`Tipo: ${ROOM_TYPE_LABELS[s("room_type") as RoomType] || "Habitación"}`);
  if (s("price")) out.push(`Precio: ${s("price")} USD al mes`);
  const where = [s("location_zone"), s("location_city"), s("location_state")].filter(Boolean).join(", ");
  if (where) out.push(`Zona: ${where}`);

  const feats = FEATURES.filter((f) => form[f.key] === true || (f.key === "private_bathroom" && specs.private_bathroom));
  if (feats.length) out.push(`Incluye: ${feats.map((f) => f.label).join(", ")}`);
  if (specs.bed_type) out.push(`Cama: ${BED_LABELS[specs.bed_type]}`);
  if (specs.ac_type !== "ninguno") out.push(`Aire acondicionado: ${AC_LABELS[specs.ac_type]}`);
  if (specs.kitchen_type) out.push(`Cocina: ${KITCHEN_LABELS[specs.kitchen_type]}${specs.kitchen_equipped ? ", equipada" : ""}`);
  if (specs.home_size_m2) out.push(`Vivienda de ${specs.home_size_m2} m²`);
  if (specs.home_bedrooms) out.push(`${specs.home_bedrooms} habitaciones en la vivienda`);
  if (specs.home_bathrooms) out.push(`${specs.home_bathrooms} baños en la vivienda`);
  if (specs.roommates) {
    const g = specs.roommates_gender ? ` (${ROOMMATES_GENDER_LABELS[specs.roommates_gender].toLowerCase()})` : "";
    out.push(`Conviven ${specs.roommates} personas${g}`);
  }
  if (specs.owner_lives_in) out.push("Quien publica vive en la casa");
  const amen = BUILDING_AMENITIES.filter((a) => specs.building_amenities.includes(a.key));
  if (amen.length) out.push(`Edificio/casa: ${amen.map((a) => a.label).join(", ")}`);

  if (GENDER_PREF_TEXT[s("gender_pref")]) out.push(GENDER_PREF_TEXT[s("gender_pref")]);
  if (d.occupations.length) out.push(`Para: ${d.occupations.map((o) => OCCUPATION_LABELS[o].toLowerCase()).join(" o ")}`);
  if (specs.age_min || specs.age_max) out.push(`Edad: ${specs.age_min || "18"}–${specs.age_max || "sin máximo"} años`);
  out.push(d.noSmokers ? "No se permite fumar" : "Se permite fumar");
  out.push(d.petsAllowed ? "Acepta mascotas" : "No acepta mascotas");
  out.push(specs.couples_allowed ? "Acepta parejas" : "No acepta parejas");
  out.push(specs.visits_allowed ? "Se permiten visitas" : "No se permiten visitas");
  if (d.minStay) out.push(`Estancia mínima: ${d.minStay} meses`);
  out.push(`Depósito: ${d.deposit} mes(es); adelanto: ${d.advance} mes(es)`);
  return out;
}

/** Pide a la IA un título y una descripción. Lanza Error con un mensaje listo para mostrar. */
export async function draftListing(d: DraftInput, notes: string): Promise<{ title: string; description: string }> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Inicia sesión para usar la IA.");
  const res = await fetch("/api/redactar", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ facts: listingFacts(d), notes }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "No se pudo redactar ahora.");
  return body as { title: string; description: string };
}
