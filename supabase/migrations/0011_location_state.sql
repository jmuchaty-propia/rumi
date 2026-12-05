-- Todos los estados de Venezuela: el anuncio guarda estado + ciudad + zona
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS location_state TEXT NOT NULL DEFAULT '';

UPDATE rooms SET location_state = CASE
  WHEN location_city = 'Caracas' AND location_zone IN ('San Bernardino', 'Los Chaguaramos') THEN 'Distrito Capital'
  WHEN location_city = 'Caracas' THEN 'Miranda'
  WHEN location_city = 'Valencia' THEN 'Carabobo'
  WHEN location_city = 'Maracaibo' THEN 'Zulia'
  WHEN location_city = 'Barquisimeto' THEN 'Lara'
  WHEN location_city = 'Lechería' THEN 'Anzoátegui'
  WHEN location_city = 'Mérida' THEN 'Mérida'
  WHEN location_city = 'Margarita' THEN 'Nueva Esparta'
  ELSE location_state END
WHERE location_state = '';

-- En Margarita la ciudad es Porlamar
UPDATE rooms SET location_city = 'Porlamar' WHERE location_city = 'Margarita';

ALTER TABLE rooms ADD CONSTRAINT rooms_location_state_check CHECK (location_state IN (
  '', 'Amazonas', 'Anzoátegui', 'Apure', 'Aragua', 'Barinas', 'Bolívar', 'Carabobo', 'Cojedes',
  'Delta Amacuro', 'Distrito Capital', 'Falcón', 'Guárico', 'La Guaira', 'Lara', 'Mérida', 'Miranda',
  'Monagas', 'Nueva Esparta', 'Portuguesa', 'Sucre', 'Táchira', 'Trujillo', 'Yaracuy', 'Zulia',
  'Dependencias Federales'
));

CREATE INDEX IF NOT EXISTS rooms_state_idx ON rooms (location_state);

GRANT SELECT (location_state) ON rooms TO anon, authenticated;
