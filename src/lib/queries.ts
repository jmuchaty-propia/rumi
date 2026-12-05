import { supabase } from "./supabase";
import { Application, Profile, Room } from "./types";

// Columnas públicas del anuncio (sin teléfono ni token). La base de datos bloquea el resto.
const ROOM_COLS =
  "id,title,description,price,currency,location_state,location_city,location_zone,room_type,gender_pref," +
  "available_from,photos,home_photos,latitude,longitude,location_exact," +
  "private_bathroom,furnished,has_washer,has_parking,has_planta,has_agua,has_wifi,has_ac," +
  "accepts_crypto,owner_direct,includes_services,verified,is_demo," +
  "smoking_allowed,pets_allowed,allowed_occupations,min_stay_months,deposit_months,advance_months," +
  "is_active,approved,rejected_reason,owner_id,created_at," +
  "owner_lives_in,publisher_type,agency_name,kitchen_type,kitchen_equipped,ac_type,bed_type," +
  "home_size_m2,home_bedrooms,home_bathrooms,roommates,roommates_gender," +
  "couples_allowed,visits_allowed,age_min,age_max,building_amenities,views";

export type NewRoom = Omit<
  Room,
  "id" | "created_at" | "verified" | "is_demo" | "is_active" | "approved" | "rejected_reason" | "owner_id" | "views"
>;

/** Anuncios públicos (activos y aprobados) */
export async function getRooms(): Promise<Room[]> {
  const { data, error } = await supabase
    .from("rooms")
    .select(ROOM_COLS)
    .eq("is_active", true)
    .eq("approved", true)
    .order("is_demo", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as Room[]) || [];
}

export async function getRoomById(id: string): Promise<Room | null> {
  const { data, error } = await supabase.from("rooms").select(ROOM_COLS).eq("id", id).maybeSingle();
  if (error) return null; // ids no-UUID hacen fallar a Postgres
  return data as unknown as Room | null;
}

export async function createRoom(room: NewRoom, ownerId: string): Promise<string> {
  const id = crypto.randomUUID();
  const { error } = await supabase.from("rooms").insert({ ...room, id, owner_id: ownerId });
  if (error) throw error;
  return id;
}

export async function getMyRooms(ownerId: string): Promise<Room[]> {
  const { data, error } = await supabase
    .from("rooms")
    .select(ROOM_COLS)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as Room[]) || [];
}

export async function setRoomActive(id: string, active: boolean) {
  const { error } = await supabase.from("rooms").update({ is_active: active }).eq("id", id);
  if (error) throw error;
}

// ---- Perfil ----

export async function getProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

/** Crea el perfil vacío la primera vez que la persona entra */
export async function ensureProfile(
  id: string,
  seed: { name?: string; last_name?: string; avatar_url?: string | null }
): Promise<Profile> {
  const existing = await getProfile(id);
  if (existing) return existing;
  const { data, error } = await supabase
    .from("profiles")
    .insert({ id, name: seed.name ?? "", last_name: seed.last_name ?? "", avatar_url: seed.avatar_url ?? null })
    .select("*")
    .single();
  if (error) {
    // Otra pestaña lo creó al mismo tiempo
    const again = await getProfile(id);
    if (again) return again;
    throw error;
  }
  return data as Profile;
}

export async function updateProfile(id: string, patch: Partial<Profile>): Promise<Profile> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _ignore, created_at: _c, ...rest } = patch;
  const { data, error } = await supabase.from("profiles").update(rest).eq("id", id).select("*").single();
  if (error) throw error;
  return data as Profile;
}

// ---- Postulaciones ----

export async function applyToRoom(a: {
  room_id: string;
  applicant_id: string;
  message: string;
  move_in_date: string | null;
}): Promise<void> {
  const { error } = await supabase.from("applications").insert({ ...a, status: "pendiente" });
  if (error) {
    if (error.code === "23505") throw new Error("ya_postulado");
    throw error;
  }
}

export async function getMyApplicationFor(roomId: string, uid: string): Promise<Application | null> {
  const { data } = await supabase
    .from("applications")
    .select("id,room_id,applicant_id,message,move_in_date,status,created_at")
    .eq("room_id", roomId)
    .eq("applicant_id", uid)
    .maybeSingle();
  return (data as Application | null) ?? null;
}

export type SentApplication = Application & { room: Room | null };

export async function getSentApplications(uid: string): Promise<SentApplication[]> {
  const { data, error } = await supabase
    .from("applications")
    .select("id,room_id,applicant_id,message,move_in_date,status,created_at")
    .eq("applicant_id", uid)
    .order("created_at", { ascending: false });
  if (error) throw error;
  const apps = (data as Application[]) || [];
  const ids = Array.from(new Set(apps.map((a) => a.room_id)));
  let rooms: Room[] = [];
  if (ids.length) {
    const r = await supabase.from("rooms").select(ROOM_COLS).in("id", ids);
    rooms = (r.data as unknown as Room[]) || [];
  }
  return apps.map((a) => ({ ...a, room: rooms.find((r) => r.id === a.room_id) ?? null }));
}

export type ReceivedApplication = Application & { profile: Profile | null };

export async function getRoomApplications(roomId: string): Promise<ReceivedApplication[]> {
  const { data, error } = await supabase
    .from("applications")
    .select("id,room_id,applicant_id,message,move_in_date,status,created_at,profile:profiles(*)")
    .eq("room_id", roomId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as ReceivedApplication[]) || [];
}

/** Cuántas postulaciones nuevas tiene cada uno de mis anuncios */
export async function getPendingCounts(roomIds: string[]): Promise<Record<string, number>> {
  if (!roomIds.length) return {};
  const { data } = await supabase
    .from("applications")
    .select("room_id")
    .in("room_id", roomIds)
    .eq("status", "pendiente");
  const out: Record<string, number> = {};
  for (const row of (data as { room_id: string }[]) || []) out[row.room_id] = (out[row.room_id] || 0) + 1;
  return out;
}

/** Postulaciones sin responder en todos los anuncios de quien publica (para el aviso de la barra) */
export async function getMyPendingTotal(uid: string): Promise<number> {
  const { count } = await supabase
    .from("applications")
    .select("id,rooms!inner(owner_id)", { count: "exact", head: true })
    .eq("rooms.owner_id", uid)
    .eq("status", "pendiente");
  return count ?? 0;
}

export async function setApplicationStatus(id: string, status: string) {
  const { error } = await supabase.from("applications").update({ status }).eq("id", id);
  if (error) throw error;
}

// ---- Panel de administración (las funciones comprueban en la base que seas admin) ----

export async function amIAdmin(): Promise<boolean> {
  const { data } = await supabase.rpc("am_i_admin");
  return data === true;
}

export type AdminRoom = Room & { owner: Pick<Profile, "name" | "last_name" | "phone"> | null };

/** Anuncios por revisar: pendientes (sin rechazar) y los ya rechazados */
export async function getRoomsForReview(): Promise<AdminRoom[]> {
  const { data, error } = await supabase
    .from("rooms")
    .select(ROOM_COLS)
    .eq("approved", false)
    .eq("is_demo", false)
    .order("created_at", { ascending: true });
  if (error) throw error;
  const rooms = (data as unknown as Room[]) || [];
  const ownerIds = Array.from(new Set(rooms.map((r) => r.owner_id).filter((x): x is string => !!x)));
  let owners: Pick<Profile, "id" | "name" | "last_name" | "phone">[] = [];
  if (ownerIds.length) {
    const p = await supabase.from("profiles").select("id,name,last_name,phone").in("id", ownerIds);
    owners = (p.data as typeof owners) || [];
  }
  return rooms.map((r) => ({ ...r, owner: owners.find((o) => o.id === r.owner_id) ?? null }));
}

export async function reviewRoom(roomId: string, approve: boolean, reason?: string) {
  const { error } = await supabase.rpc("admin_review_room", {
    p_room: roomId,
    p_approve: approve,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export interface AdminReport {
  id: string;
  room_id: string;
  reason: string;
  comment: string;
  created_at: string;
  resolved_at: string | null;
  room: Pick<Room, "id" | "title" | "location_zone" | "approved" | "photos"> | null;
}

export async function getReports(): Promise<AdminReport[]> {
  const { data, error } = await supabase
    .from("room_reports")
    .select("id,room_id,reason,comment,created_at,resolved_at,room:rooms(id,title,location_zone,approved,photos)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data as unknown as AdminReport[]) || [];
}

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  created_at: string;
  handled_at: string | null;
}

export async function getContactMessages(): Promise<AdminMessage[]> {
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id,name,email,topic,message,created_at,handled_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data as AdminMessage[]) || [];
}

export async function markDone(kind: "report" | "message", id: string, done = true) {
  const { error } = await supabase.rpc("admin_mark_done", { p_kind: kind, p_id: id, p_done: done });
  if (error) throw error;
}

// ---- Contacto ----

export async function sendContactMessage(m: { name: string; email: string; topic: string; message: string }) {
  const { error } = await supabase.from("contact_messages").insert(m);
  if (error) throw error;
}

/**
 * Reduce la foto en el teléfono antes de subirla (máx. 1600 px, JPEG).
 * Las fotos de celular pesan 3–8 MB; así suben rápido con datos móviles
 * y no chocan con el límite de 5 MB del bucket. Si el navegador no
 * puede decodificarla (p. ej. HEIC fuera de Safari) se sube la original.
 */
async function compressImage(file: File, maxSide = 1600, quality = 0.8): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Sube una foto al bucket público y devuelve su URL. */
export async function uploadPhoto(
  file: File,
  folder: "rooms" | "homes" | "avatars"
): Promise<string> {
  const blob = await compressImage(file, folder === "avatars" ? 600 : 1600);
  const isJpeg = blob !== file || file.type === "image/jpeg";
  const ext = isJpeg ? "jpg" : file.name.split(".").pop()?.toLowerCase() || "jpg";
  const fileName = `${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("room-photos")
    .upload(fileName, blob, { contentType: isJpeg ? "image/jpeg" : file.type });
  if (error) throw error;
  const { data } = supabase.storage.from("room-photos").getPublicUrl(fileName);
  return data.publicUrl;
}

export interface OwnerCard {
  name: string;
  avatar_url: string | null;
  member_since: string;
}

/** Nombre y foto de quien publica (lo único público de su perfil) */
export async function getRoomOwner(roomId: string): Promise<OwnerCard | null> {
  const { data, error } = await supabase.rpc("room_owner_card", { p_room: roomId });
  if (error || !data || !(data as OwnerCard[]).length) return null;
  return (data as OwnerCard[])[0];
}

/** Suma una visita (una vez por sesión del navegador) */
export async function countRoomView(roomId: string) {
  try {
    const key = `rumi_view_${roomId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // sin sessionStorage: se cuenta igual
  }
  await supabase.rpc("count_room_view", { p_room: roomId });
}

export async function reportRoom(r: { room_id: string; reason: string; comment: string; reporter_id: string | null }) {
  const { error } = await supabase.from("room_reports").insert(r);
  if (error) throw error;
}
