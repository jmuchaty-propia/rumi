-- Ficha completa del anuncio, al estilo Idealista: vivienda, habitación,
-- compañeros, normas de la casa y quién publica.
ALTER TABLE rooms
  ADD COLUMN IF NOT EXISTS owner_lives_in BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS publisher_type TEXT NOT NULL DEFAULT 'particular'
    CHECK (publisher_type IN ('particular', 'inmobiliaria', 'residencia')),
  ADD COLUMN IF NOT EXISTS agency_name TEXT CHECK (agency_name IS NULL OR length(agency_name) <= 120),
  ADD COLUMN IF NOT EXISTS kitchen_type TEXT CHECK (kitchen_type IN ('gas', 'electrica', 'sin_cocina')),
  ADD COLUMN IF NOT EXISTS kitchen_equipped BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ac_type TEXT NOT NULL DEFAULT 'ninguno'
    CHECK (ac_type IN ('ninguno', 'individual', 'central')),
  ADD COLUMN IF NOT EXISTS bed_type TEXT CHECK (bed_type IN ('individual', 'matrimonial', 'queen', 'litera')),
  ADD COLUMN IF NOT EXISTS home_size_m2 INTEGER CHECK (home_size_m2 IS NULL OR home_size_m2 BETWEEN 10 AND 2000),
  ADD COLUMN IF NOT EXISTS home_bedrooms INTEGER CHECK (home_bedrooms IS NULL OR home_bedrooms BETWEEN 1 AND 30),
  ADD COLUMN IF NOT EXISTS home_bathrooms INTEGER CHECK (home_bathrooms IS NULL OR home_bathrooms BETWEEN 0 AND 20),
  ADD COLUMN IF NOT EXISTS roommates INTEGER CHECK (roommates IS NULL OR roommates BETWEEN 0 AND 30),
  ADD COLUMN IF NOT EXISTS roommates_gender TEXT CHECK (roommates_gender IN ('chicos', 'chicas', 'mixto')),
  ADD COLUMN IF NOT EXISTS couples_allowed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS visits_allowed BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS age_min INTEGER CHECK (age_min IS NULL OR age_min BETWEEN 18 AND 99),
  ADD COLUMN IF NOT EXISTS age_max INTEGER CHECK (age_max IS NULL OR age_max BETWEEN 18 AND 99);

-- El aire acondicionado ahora se describe por tipo
UPDATE rooms SET ac_type = 'individual' WHERE has_ac AND ac_type = 'ninguno';

GRANT SELECT (
  owner_lives_in, publisher_type, agency_name, kitchen_type, kitchen_equipped, ac_type, bed_type,
  home_size_m2, home_bedrooms, home_bathrooms, roommates, roommates_gender,
  couples_allowed, visits_allowed, age_min, age_max
) ON rooms TO anon, authenticated;
