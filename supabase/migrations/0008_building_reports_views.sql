-- Servicios del edificio (lo que se pregunta en Venezuela), reportes de anuncios y contador de visitas

ALTER TABLE rooms
  ADD COLUMN IF NOT EXISTS building_amenities TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS views INTEGER NOT NULL DEFAULT 0;

GRANT SELECT (building_amenities, views) ON rooms TO anon, authenticated;

-- Contar una visita a un anuncio publicado
CREATE OR REPLACE FUNCTION public.count_room_view(p_room UUID) RETURNS VOID
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.rooms SET views = views + 1 WHERE id = p_room AND is_active AND approved;
$$;
REVOKE EXECUTE ON FUNCTION public.count_room_view FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.count_room_view TO anon, authenticated;

-- Reportes de anuncios (se revisan en el panel de Supabase)
CREATE TABLE IF NOT EXISTS room_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (reason IN ('estafa', 'no_disponible', 'fotos_falsas', 'datos_falsos', 'inapropiado', 'otro')),
  comment TEXT NOT NULL DEFAULT '' CHECK (length(comment) <= 2000),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE room_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON room_reports FROM anon, authenticated;
GRANT INSERT ON room_reports TO anon, authenticated;
CREATE POLICY "Anyone can report a room" ON room_reports FOR INSERT TO anon, authenticated
  WITH CHECK (reporter_id IS NULL OR reporter_id = auth.uid());
