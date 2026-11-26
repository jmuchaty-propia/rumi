-- Cuentas de usuario (correo o Google), perfil completo de quien busca,
-- más características de la habitación y moderación de anuncios.
-- Se retira "Personas buscando": los perfiles ya no son públicos; solo
-- los ve el dueño de una habitación a la que la persona se postuló.

-- 1. Perfil (uno por usuario de Supabase Auth)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  age INTEGER CHECK (age IS NULL OR age BETWEEN 18 AND 99),
  gender TEXT CHECK (gender IN ('masculino', 'femenino', 'prefiero_no_decir')),
  avatar_url TEXT,
  phone TEXT,
  occupation_type TEXT CHECK (occupation_type IN ('trabajador', 'estudiante', 'otro')),
  university TEXT,
  career TEXT,
  occupation TEXT,
  smoker BOOLEAN,
  has_pets BOOLEAN,
  schedule TEXT CHECK (schedule IN ('madrugador', 'nocturno', 'flexible')),
  lifestyle TEXT CHECK (lifestyle IN ('tranquilo', 'social', 'equilibrado')),
  preferred_city TEXT,
  budget_max NUMERIC CHECK (budget_max IS NULL OR budget_max >= 0),
  move_in_date DATE,
  stay_months INTEGER CHECK (stay_months IS NULL OR stay_months BETWEEN 3 AND 36),
  bio TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS profiles_set_updated_at ON profiles;
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON profiles FROM anon;
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

-- 2. Habitaciones: dueño, moderación y más características
ALTER TABLE rooms
  ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS approved BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS private_bathroom BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS furnished BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_washer BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_parking BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pets_allowed BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS rooms_owner_idx ON rooms (owner_id);

-- El teléfono sale del perfil del dueño; ya no es obligatorio en el anuncio
ALTER TABLE rooms ALTER COLUMN phone DROP NOT NULL;

-- Los anuncios que ya existen (ejemplos) quedan aprobados
UPDATE rooms SET approved = true WHERE owner_id IS NULL;

-- Estancia mínima de 1 mes ya no existe: pasa a 3
UPDATE rooms SET min_stay_months = 3 WHERE min_stay_months IS NOT NULL AND min_stay_months < 3;

GRANT SELECT (
  owner_id, approved, private_bathroom, furnished, has_washer, has_parking, pets_allowed
) ON rooms TO anon, authenticated;

-- 3. Postulaciones: ahora van ligadas a la cuenta de quien busca
ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS applicant_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  ALTER COLUMN name DROP NOT NULL,
  ALTER COLUMN last_name DROP NOT NULL,
  ALTER COLUMN age DROP NOT NULL,
  ALTER COLUMN occupation_type DROP NOT NULL,
  ALTER COLUMN smoker DROP NOT NULL,
  ALTER COLUMN phone DROP NOT NULL;

-- Funciones de ayuda fuera del esquema público (no se exponen por la API)
CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.owns_room(p_room UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.rooms r WHERE r.id = p_room AND r.owner_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION private.applied_to_my_room(p_profile UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.applications a
    JOIN public.rooms r ON r.id = a.room_id
    WHERE a.applicant_id = p_profile AND r.owner_id = auth.uid()
  );
$$;

REVOKE EXECUTE ON FUNCTION private.owns_room, private.applied_to_my_room FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.owns_room, private.applied_to_my_room TO authenticated;

-- Lectura pública: solo activos Y aprobados. El dueño ve también los suyos.
DROP POLICY IF EXISTS "Active rooms are publicly readable" ON rooms;
CREATE POLICY "Active approved rooms are publicly readable"
  ON rooms FOR SELECT USING (is_active AND approved);
DROP POLICY IF EXISTS "Owners read own rooms" ON rooms;
CREATE POLICY "Owners read own rooms"
  ON rooms FOR SELECT TO authenticated USING (owner_id = auth.uid());

-- Publicar requiere cuenta. Entra pendiente de aprobación.
DROP POLICY IF EXISTS "Anyone can insert rooms" ON rooms;
REVOKE INSERT ON rooms FROM anon;
GRANT INSERT ON rooms TO authenticated;
DROP POLICY IF EXISTS "Users publish own rooms" ON rooms;
CREATE POLICY "Users publish own rooms"
  ON rooms FOR INSERT TO authenticated WITH CHECK (
    owner_id = auth.uid() AND verified = false AND is_demo = false AND approved = false
  );

-- El dueño puede pausar / reactivar su anuncio
GRANT UPDATE (is_active) ON rooms TO authenticated;
DROP POLICY IF EXISTS "Owners update own rooms" ON rooms;
CREATE POLICY "Owners update own rooms"
  ON rooms FOR UPDATE TO authenticated
  USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

-- 3b. Postulaciones: permisos
CREATE UNIQUE INDEX IF NOT EXISTS applications_room_applicant_idx
  ON applications (room_id, applicant_id);

DROP POLICY IF EXISTS "Anyone can apply to an active real room" ON applications;
REVOKE ALL ON applications FROM anon;
GRANT SELECT, INSERT ON applications TO authenticated;
GRANT UPDATE (status) ON applications TO authenticated;

CREATE POLICY "Users apply to active real rooms"
  ON applications FOR INSERT TO authenticated WITH CHECK (
    applicant_id = auth.uid()
    AND status = 'pendiente'
    AND EXISTS (
      SELECT 1 FROM rooms r
      WHERE r.id = room_id AND r.is_active AND r.approved AND NOT r.is_demo
        AND r.owner_id IS DISTINCT FROM auth.uid()
    )
  );
CREATE POLICY "Applicant or room owner read applications"
  ON applications FOR SELECT TO authenticated USING (
    applicant_id = auth.uid() OR private.owns_room(room_id)
  );
CREATE POLICY "Room owner updates application status"
  ON applications FOR UPDATE TO authenticated
  USING (private.owns_room(room_id)) WITH CHECK (private.owns_room(room_id));

-- 4. Perfiles: cada quien el suyo; el dueño ve el de quien se postuló a su cuarto
CREATE POLICY "Users read own profile"
  ON profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Owners read applicant profiles"
  ON profiles FOR SELECT TO authenticated USING (private.applied_to_my_room(id));
CREATE POLICY "Users create own profile"
  ON profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "Users update own profile"
  ON profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- 5. Se retira "Personas buscando" e invitaciones
REVOKE INSERT ON seekers, invitations FROM anon, authenticated;
UPDATE seekers SET is_active = false;

-- 6. Fotos: solo con cuenta
DROP POLICY IF EXISTS "Anyone can upload room photos" ON storage.objects;
CREATE POLICY "Signed-in users upload room photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'room-photos');

-- 7. Aviso de seguridad de Supabase
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM anon, authenticated, PUBLIC;

-- 8. Formulario de contacto (se leen en el panel de Supabase)
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  email TEXT NOT NULL CHECK (length(email) BETWEEN 3 AND 200),
  topic TEXT NOT NULL DEFAULT 'general',
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 3000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON contact_messages FROM anon, authenticated;
GRANT INSERT ON contact_messages TO anon, authenticated;
CREATE POLICY "Anyone can send a contact message"
  ON contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
