export type Gender = "masculino" | "femenino" | "prefiero_no_decir";
export type OccupationType = "trabajador" | "estudiante" | "otro";
export type Schedule = "madrugador" | "nocturno" | "flexible";
export type Lifestyle = "tranquilo" | "social" | "equilibrado";
export type GenderPref = "cualquiera" | "solo_mujeres" | "solo_hombres";
export type RoomType = "privada" | "anexo" | "estudio";
export type PublisherType = "particular" | "inmobiliaria" | "residencia";
export type KitchenType = "gas" | "electrica" | "sin_cocina";
export type AcType = "ninguno" | "individual" | "central";
export type BedType = "individual" | "matrimonial" | "queen" | "litera";
export type RoommatesGender = "chicos" | "chicas" | "mixto";

export const PUBLISHER_LABELS: Record<PublisherType, string> = {
  particular: "Particular",
  inmobiliaria: "Inmobiliaria",
  residencia: "Residencia o coliving",
};
export const KITCHEN_LABELS: Record<KitchenType, string> = {
  gas: "Cocina a gas",
  electrica: "Cocina eléctrica",
  sin_cocina: "Sin acceso a cocina",
};
export const AC_LABELS: Record<AcType, string> = {
  ninguno: "Sin aire acondicionado",
  individual: "Aire acondicionado en la habitación",
  central: "Aire acondicionado central",
};
export const BED_LABELS: Record<BedType, string> = {
  individual: "Cama individual",
  matrimonial: "Cama matrimonial",
  queen: "Cama queen",
  litera: "Litera",
};
export const ROOMMATES_GENDER_LABELS: Record<RoommatesGender, string> = {
  chicos: "Chicos",
  chicas: "Chicas",
  mixto: "Chicos y chicas",
};

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  privada: "Habitación",
  anexo: "Anexo",
  estudio: "Estudio",
};

/** Etiqueta corta para tarjetas y chips */
export const ROOM_TYPE_SHORT: Record<RoomType, string> = {
  privada: "Habitación",
  anexo: "Anexo",
  estudio: "Estudio",
};

export const ROOM_TYPE_HINTS: Record<RoomType, string> = {
  privada: "Un cuarto solo para ti dentro de una casa o apartamento compartido.",
  estudio: "Mini apartamento con baño y cocina propios. Puede estar en un edificio tipo coliving con áreas comunes.",
  anexo: "Espacio independiente con entrada propia y normalmente baño y cocina propios.",
};

export interface Room {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: "USD" | "VES";
  location_state: string;
  location_city: string;
  location_zone: string;
  latitude: number | null;
  longitude: number | null;
  /** true = pin exacto; false = zona aproximada (~500 m) */
  location_exact: boolean;
  room_type: RoomType;
  gender_pref: GenderPref;
  available_from: string | null;
  /** Fotos de la habitación */
  photos: string[];
  /** Fotos de la casa / áreas comunes */
  home_photos: string[];
  // Características
  private_bathroom: boolean;
  furnished: boolean;
  has_washer: boolean;
  has_parking: boolean;
  has_planta: boolean;
  has_agua: boolean;
  has_wifi: boolean;
  has_ac: boolean;
  accepts_crypto: boolean;
  owner_direct: boolean;
  includes_services: boolean;
  verified: boolean;
  // Condiciones del dueño
  smoking_allowed: boolean;
  pets_allowed: boolean;
  /** vacío = cualquiera */
  allowed_occupations: OccupationType[];
  min_stay_months: number | null;
  deposit_months: number;
  advance_months: number;
  // Vivienda y habitación (estilo ficha Idealista)
  owner_lives_in: boolean;
  publisher_type: PublisherType;
  agency_name: string | null;
  kitchen_type: KitchenType | null;
  kitchen_equipped: boolean;
  ac_type: AcType;
  bed_type: BedType | null;
  home_size_m2: number | null;
  home_bedrooms: number | null;
  home_bathrooms: number | null;
  /** Personas que viven hoy en la casa (sin contar a quien llega) */
  roommates: number | null;
  roommates_gender: RoommatesGender | null;
  // Normas
  couples_allowed: boolean;
  visits_allowed: boolean;
  age_min: number | null;
  age_max: number | null;
  /** Servicios del edificio o la casa (claves de BUILDING_AMENITIES) */
  building_amenities: string[];
  views: number;
  /** Anuncio de ejemplo (no contactable) */
  is_demo: boolean;
  is_active: boolean;
  /** Revisado por Rumi antes de salir en la búsqueda */
  approved: boolean;
  /** Si Rumi rechazó o retiró el anuncio, el motivo (lo ve quien publica) */
  rejected_reason: string | null;
  owner_id: string | null;
  created_at: string;
}

/** Perfil de la cuenta. Solo lo ve su dueño y quien recibe su postulación. */
export interface Profile {
  id: string;
  name: string;
  last_name: string;
  age: number | null;
  gender: Gender | null;
  avatar_url: string | null;
  phone: string | null;
  occupation_type: OccupationType | null;
  university: string | null;
  career: string | null;
  occupation: string | null;
  smoker: boolean | null;
  has_pets: boolean | null;
  schedule: Schedule | null;
  lifestyle: Lifestyle | null;
  preferred_city: string | null;
  budget_max: number | null;
  move_in_date: string | null;
  stay_months: number | null;
  bio: string;
  created_at?: string;
}

export type RequestStatus = "pendiente" | "aceptada" | "rechazada";

/** Postulación de una persona a una habitación */
export interface Application {
  id: string;
  room_id: string;
  applicant_id: string;
  message: string;
  move_in_date: string | null;
  status: RequestStatus;
  created_at: string;
}

export const GENDER_LABELS: Record<Gender, string> = {
  masculino: "Chico",
  femenino: "Chica",
  prefiero_no_decir: "Prefiero no decir",
};

export const OCCUPATION_LABELS: Record<OccupationType, string> = {
  estudiante: "Estudiante",
  trabajador: "Trabajo",
  otro: "Otro",
};

export const OCCUPATION_PLURAL: Record<OccupationType, string> = {
  trabajador: "trabajadores",
  estudiante: "estudiantes",
  otro: "otros",
};

export const SCHEDULE_LABELS: Record<Schedule, string> = {
  madrugador: "Madrugador/a",
  nocturno: "Nocturno/a",
  flexible: "Flexible",
};

export const LIFESTYLE_LABELS: Record<Lifestyle, string> = {
  tranquilo: "Tranquilo/a, casero/a",
  equilibrado: "Equilibrado/a",
  social: "Sociable, recibo visitas",
};

export const UNIVERSITIES = [
  "Universidad Central de Venezuela (UCV)",
  "Universidad Católica Andrés Bello (UCAB)",
  "Universidad Simón Bolívar (USB)",
  "Universidad Metropolitana (UNIMET)",
  "Universidad Santa María (USM)",
  "Universidad Monteávila (UMA)",
  "Universidad Alejandro de Humboldt (UNIHUMBOLDT)",
  "Universidad Nacional Experimental de la Fuerza Armada (UNEFA)",
  "Universidad Pedagógica Experimental Libertador (UPEL)",
  "Universidad Nacional Experimental Politécnica (UNEXPO)",
  "Universidad de Carabobo (UC)",
  "Universidad Arturo Michelena (UAM)",
  "Universidad del Zulia (LUZ)",
  "Universidad Rafael Urdaneta (URU)",
  "Universidad Dr. Rafael Belloso Chacín (URBE)",
  "Universidad de Los Andes (ULA)",
  "Universidad Centroccidental Lisandro Alvarado (UCLA)",
  "Universidad Fermín Toro (UFT)",
  "Universidad de Oriente (UDO)",
  "Universidad Nueva Esparta (UNE)",
  "Universidad Yacambú (UNY)",
];

/** Sin estancias de 1 mes: Rumi es para mediano y largo plazo */
export const STAY_OPTIONS = [
  { v: 3, label: "3 meses" },
  { v: 6, label: "6 meses" },
  { v: 12, label: "1 año o más" },
];

export function stayLabel(m: number | null) {
  if (!m) return "Sin mínimo";
  if (m >= 12) return m === 12 ? "1 año" : `${m} meses`;
  return `${m} meses`;
}

export function fullName(p: Pick<Profile, "name" | "last_name">) {
  return `${p.name} ${p.last_name}`.trim();
}

/** "Estudiante · UCAB · Derecho" */
export function occupationLine(p: Profile) {
  if (p.occupation_type === "estudiante")
    return ["Estudiante", shortUniversity(p.university), p.career].filter(Boolean).join(" · ");
  if (p.occupation_type === "trabajador")
    return p.occupation ? `Trabaja: ${p.occupation}` : "Trabaja";
  return p.occupation || "";
}

/** "Universidad Católica Andrés Bello (UCAB)" → "UCAB" */
export function shortUniversity(u: string | null) {
  if (!u) return "";
  const m = u.match(/\(([^)]+)\)\s*$/);
  return m ? m[1] : u;
}

/** Campos que faltan para poder postularse */
export function missingProfileFields(p: Profile | null): string[] {
  if (!p) return ["perfil"];
  const out: string[] = [];
  if (!p.name.trim() || !p.last_name.trim()) out.push("nombre y apellido");
  if (!p.age) out.push("edad");
  if (!p.gender) out.push("si eres chico o chica");
  if (!p.phone) out.push("WhatsApp");
  if (!p.occupation_type) out.push("ocupación");
  if (p.occupation_type === "estudiante" && !p.university) out.push("universidad");
  if (p.smoker === null) out.push("si fumas");
  if (p.has_pets === null) out.push("si tienes mascota");
  if (!p.stay_months) out.push("tiempo de estancia");
  return out;
}

/** 0–100: qué tan completo está el perfil (incluye lo opcional) */
export function profileCompleteness(p: Profile | null): number {
  if (!p) return 0;
  const checks = [
    p.name && p.last_name,
    p.age,
    p.gender,
    p.phone,
    p.avatar_url,
    p.occupation_type,
    p.occupation_type !== "estudiante" || p.university,
    p.smoker !== null,
    p.has_pets !== null,
    p.schedule,
    p.lifestyle,
    p.preferred_city,
    p.budget_max,
    p.move_in_date,
    p.stay_months,
    p.bio.trim().length >= 30,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

/** Qué condiciones del anuncio NO cumple una persona */
export function conditionMismatches(
  room: Pick<
    Room,
    "smoking_allowed" | "pets_allowed" | "allowed_occupations" | "min_stay_months" | "gender_pref"
  > &
    Partial<Pick<Room, "age_min" | "age_max">>,
  p: Partial<Pick<Profile, "smoker" | "has_pets" | "occupation_type" | "stay_months" | "gender" | "age">>
): string[] {
  const out: string[] = [];
  if (p.age && ((room.age_min && p.age < room.age_min) || (room.age_max && p.age > room.age_max)))
    out.push(`Edad ${room.age_min ?? 18}–${room.age_max ?? 99}`);
  if (!room.smoking_allowed && p.smoker) out.push("Solo no fumadores");
  if (!room.pets_allowed && p.has_pets) out.push("No se aceptan mascotas");
  if (
    room.allowed_occupations.length > 0 &&
    p.occupation_type &&
    !room.allowed_occupations.includes(p.occupation_type)
  )
    out.push("Solo " + room.allowed_occupations.map((o) => OCCUPATION_PLURAL[o]).join(" o "));
  if (room.min_stay_months && p.stay_months && p.stay_months < room.min_stay_months)
    out.push(`Estancia mínima ${stayLabel(room.min_stay_months)}`);
  if (room.gender_pref === "solo_mujeres" && p.gender === "masculino") out.push("Solo chicas");
  if (room.gender_pref === "solo_hombres" && p.gender === "femenino") out.push("Solo chicos");
  return out;
}

/** Lo que hay que pagar para mudarse: depósito + meses adelantados */
export function moveInCost(r: Pick<Room, "price" | "deposit_months" | "advance_months">) {
  return r.price * (r.deposit_months + r.advance_months);
}

/** Los 23 estados, el Distrito Capital y las Dependencias Federales, con sus ciudades principales */
export const STATES: { name: string; center: [number, number]; cities: string[] }[] = [
  { name: "Amazonas", center: [5.663, -67.624], cities: ["Puerto Ayacucho"] },
  { name: "Anzoátegui", center: [10.17, -64.67], cities: ["Lechería", "Barcelona", "Puerto La Cruz", "El Tigre", "Anaco"] },
  { name: "Apure", center: [7.889, -67.473], cities: ["San Fernando de Apure", "Guasdualito"] },
  { name: "Aragua", center: [10.246, -67.596], cities: ["Maracay", "Turmero", "La Victoria", "Cagua"] },
  { name: "Barinas", center: [8.622, -70.207], cities: ["Barinas", "Socopó"] },
  { name: "Bolívar", center: [8.296, -62.711], cities: ["Puerto Ordaz", "San Félix", "Ciudad Bolívar", "Upata"] },
  { name: "Carabobo", center: [10.162, -68.008], cities: ["Valencia", "Naguanagua", "San Diego", "Puerto Cabello", "Guacara"] },
  { name: "Cojedes", center: [9.661, -68.583], cities: ["San Carlos", "Tinaquillo"] },
  { name: "Delta Amacuro", center: [9.058, -62.05], cities: ["Tucupita"] },
  { name: "Distrito Capital", center: [10.506, -66.914], cities: ["Caracas"] },
  { name: "Falcón", center: [11.405, -69.673], cities: ["Coro", "Punto Fijo", "Tucacas"] },
  { name: "Guárico", center: [9.911, -67.354], cities: ["San Juan de los Morros", "Calabozo", "Valle de la Pascua"] },
  { name: "La Guaira", center: [10.6, -66.93], cities: ["La Guaira", "Catia La Mar", "Macuto"] },
  { name: "Lara", center: [10.068, -69.347], cities: ["Barquisimeto", "Cabudare", "Carora"] },
  { name: "Mérida", center: [8.59, -71.156], cities: ["Mérida", "El Vigía", "Ejido"] },
  { name: "Miranda", center: [10.47, -66.84], cities: ["Caracas (Chacao, Baruta, Sucre, El Hatillo)", "Los Teques", "Guarenas", "Guatire", "Charallave", "Higuerote"] },
  { name: "Monagas", center: [9.746, -63.183], cities: ["Maturín", "Punta de Mata"] },
  { name: "Nueva Esparta", center: [10.957, -63.85], cities: ["Porlamar", "Pampatar", "La Asunción", "Juan Griego"] },
  { name: "Portuguesa", center: [9.555, -69.195], cities: ["Acarigua", "Araure", "Guanare"] },
  { name: "Sucre", center: [10.456, -64.167], cities: ["Cumaná", "Carúpano"] },
  { name: "Táchira", center: [7.767, -72.225], cities: ["San Cristóbal", "Táriba", "San Antonio del Táchira"] },
  { name: "Trujillo", center: [9.317, -70.604], cities: ["Valera", "Trujillo", "Boconó"] },
  { name: "Yaracuy", center: [10.34, -68.742], cities: ["San Felipe", "Yaritagua", "Chivacoa"] },
  { name: "Zulia", center: [10.642, -71.612], cities: ["Maracaibo", "San Francisco", "Cabimas", "Ciudad Ojeda"] },
  { name: "Dependencias Federales", center: [11.85, -66.75], cities: ["Los Roques"] },
];

export const STATE_NAMES = STATES.map((s) => s.name);

/** Estados con más movimiento, para los accesos rápidos de la portada */
export const POPULAR_STATES = ["Distrito Capital", "Miranda", "Carabobo", "Zulia", "Lara", "Anzoátegui", "Nueva Esparta", "Mérida"];

export function stateCenter(name: string): [number, number] | null {
  return STATES.find((s) => s.name === name)?.center ?? null;
}

export const VENEZUELA_CENTER: [number, number] = [8.5, -66.5];

/** Radio (m) del círculo que se muestra cuando la ubicación es aproximada */
export const APPROX_RADIUS_M = 500;

/** Características de la habitación, en el orden en que se muestran */
export const FEATURES = [
  { key: "private_bathroom", label: "Baño privado" },
  { key: "furnished", label: "Amueblada" },
  { key: "has_wifi", label: "WiFi" },
  { key: "has_ac", label: "Aire acondicionado" },
  { key: "has_washer", label: "Lavadora" },
  { key: "has_parking", label: "Estacionamiento" },
  { key: "has_planta", label: "Planta eléctrica" },
  { key: "has_agua", label: "Agua todo el día" },
  { key: "includes_services", label: "Servicios incluidos" },
  { key: "accepts_crypto", label: "Acepta crypto" },
] as const;

export type FeatureKey = (typeof FEATURES)[number]["key"];

/** Lo que se pregunta siempre en Venezuela sobre el edificio o la casa */
export const BUILDING_AMENITIES = [
  { key: "vigilancia", label: "Vigilancia 24h" },
  { key: "conjunto_cerrado", label: "Conjunto o edificio cerrado" },
  { key: "ascensor", label: "Ascensor" },
  { key: "pozo", label: "Pozo de agua" },
  { key: "tanque", label: "Tanque de agua" },
  { key: "hidroneumatico", label: "Hidroneumático" },
  { key: "calentador", label: "Calentador de agua" },
  { key: "gas_directo", label: "Gas directo" },
  { key: "gas_bombona", label: "Gas por bombona" },
  { key: "fibra", label: "Internet por fibra óptica" },
  { key: "areas_comunes", label: "Áreas comunes" },
  { key: "piscina", label: "Piscina" },
  { key: "transporte", label: "Cerca de transporte público" },
] as const;

export const AMENITY_LABEL: Record<string, string> = Object.fromEntries(
  BUILDING_AMENITIES.map((a) => [a.key, a.label])
);

export const REPORT_REASONS: [string, string][] = [
  ["estafa", "Parece una estafa"],
  ["no_disponible", "Ya no está disponible"],
  ["fotos_falsas", "Las fotos no son reales"],
  ["datos_falsos", "Precio o datos falsos"],
  ["inapropiado", "Contenido inapropiado"],
  ["otro", "Otro motivo"],
];
