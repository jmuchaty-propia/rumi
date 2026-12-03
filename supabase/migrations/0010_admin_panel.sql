-- Panel privado /admin: revisar anuncios, denuncias y mensajes de contacto sin entrar a Supabase.
-- Quién es admin se da de alta a mano:
--   INSERT INTO private.admins (user_id, note) VALUES ('<uuid de auth.users>', 'Nombre');

CREATE TABLE IF NOT EXISTS private.admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION private.is_admin() RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM private.admins a WHERE a.user_id = auth.uid());
$$;
REVOKE EXECUTE ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- Para que la web sepa si mostrar el enlace al panel
CREATE OR REPLACE FUNCTION public.am_i_admin() RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT private.is_admin();
$$;
REVOKE EXECUTE ON FUNCTION public.am_i_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.am_i_admin() TO authenticated;

-- 1. Anuncios: motivo de rechazo (lo ve quien publica en /cuenta)
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS rejected_reason TEXT;
GRANT SELECT (rejected_reason) ON rooms TO anon, authenticated;

DROP POLICY IF EXISTS "Admins read all rooms" ON rooms;
CREATE POLICY "Admins read all rooms" ON rooms FOR SELECT TO authenticated
  USING (private.is_admin());

-- Ver quién publica (nombre y teléfono) para poder contactarle
DROP POLICY IF EXISTS "Admins read profiles" ON profiles;
CREATE POLICY "Admins read profiles" ON profiles FOR SELECT TO authenticated
  USING (private.is_admin());

-- Aprobar / rechazar / retirar. p_reason NULL = aprobar; con texto = rechazar o retirar.
CREATE OR REPLACE FUNCTION public.admin_review_room(p_room UUID, p_approve BOOLEAN, p_reason TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'solo_admin' USING ERRCODE = '42501';
  END IF;
  UPDATE public.rooms
     SET approved = p_approve,
         rejected_reason = CASE WHEN p_approve THEN NULL ELSE NULLIF(btrim(p_reason), '') END
   WHERE id = p_room;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_review_room FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_room TO authenticated;

-- 2. Denuncias: leer y marcar como revisadas
ALTER TABLE room_reports ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;
GRANT SELECT ON room_reports TO authenticated;
DROP POLICY IF EXISTS "Admins read reports" ON room_reports;
CREATE POLICY "Admins read reports" ON room_reports FOR SELECT TO authenticated
  USING (private.is_admin());

-- 3. Mensajes de contacto: leer y marcar como atendidos
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS handled_at TIMESTAMPTZ;
GRANT SELECT ON contact_messages TO authenticated;
DROP POLICY IF EXISTS "Admins read contact messages" ON contact_messages;
CREATE POLICY "Admins read contact messages" ON contact_messages FOR SELECT TO authenticated
  USING (private.is_admin());

CREATE OR REPLACE FUNCTION public.admin_mark_done(p_kind TEXT, p_id UUID, p_done BOOLEAN DEFAULT true)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'solo_admin' USING ERRCODE = '42501';
  END IF;
  IF p_kind = 'report' THEN
    UPDATE public.room_reports SET resolved_at = CASE WHEN p_done THEN now() END WHERE id = p_id;
  ELSIF p_kind = 'message' THEN
    UPDATE public.contact_messages SET handled_at = CASE WHEN p_done THEN now() END WHERE id = p_id;
  ELSE
    RAISE EXCEPTION 'tipo_invalido';
  END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_mark_done FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_mark_done TO authenticated;
