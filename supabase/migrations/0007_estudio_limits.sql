-- Sin habitaciones compartidas; nuevo tipo "estudio" (mini apartamento, p. ej. en un coliving).
-- Límite de 5 anuncios gratis por cuenta: desde el 6.º se pide plan profesional.

DELETE FROM rooms WHERE is_demo AND room_type = 'compartida' AND location_city = 'Mérida';
UPDATE rooms SET room_type = 'privada' WHERE room_type = 'compartida';

ALTER TABLE rooms DROP CONSTRAINT IF EXISTS rooms_room_type_check;
ALTER TABLE rooms ADD CONSTRAINT rooms_room_type_check
  CHECK (room_type IN ('privada', 'anexo', 'estudio'));

-- Cuentas con plan profesional: se dan de alta a mano (no se expone por la API)
CREATE TABLE IF NOT EXISTS private.listing_plans (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  max_listings INTEGER NOT NULL CHECK (max_listings > 0),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION private.enforce_free_listings() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.owner_id IS NOT NULL AND (
    SELECT count(*) FROM public.rooms r WHERE r.owner_id = NEW.owner_id AND NOT r.is_demo
  ) >= COALESCE(
    (SELECT p.max_listings FROM private.listing_plans p WHERE p.user_id = NEW.owner_id), 5
  ) THEN
    RAISE EXCEPTION 'limite_anuncios' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS rooms_free_listings ON rooms;
CREATE TRIGGER rooms_free_listings BEFORE INSERT ON rooms
  FOR EACH ROW EXECUTE FUNCTION private.enforce_free_listings();
