-- Anexos (espacio independiente con entrada propia) y tarjeta pública del anunciante

ALTER TABLE rooms DROP CONSTRAINT IF EXISTS rooms_room_type_check;
ALTER TABLE rooms ADD CONSTRAINT rooms_room_type_check
  CHECK (room_type IN ('privada', 'compartida', 'anexo'));

-- Solo nombre de pila, foto y fecha de alta del anunciante de un anuncio publicado.
-- El resto del perfil (teléfono, apellido, etc.) sigue siendo privado.
CREATE OR REPLACE FUNCTION public.room_owner_card(p_room UUID)
RETURNS TABLE (name TEXT, avatar_url TEXT, member_since TIMESTAMPTZ)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT p.name, p.avatar_url, p.created_at
  FROM public.rooms r
  JOIN public.profiles p ON p.id = r.owner_id
  WHERE r.id = p_room AND r.is_active AND r.approved;
$$;
REVOKE EXECUTE ON FUNCTION public.room_owner_card FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.room_owner_card TO anon, authenticated;
