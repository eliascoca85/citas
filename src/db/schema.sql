-- Script SQL para PostgreSQL: Citas Multimedia
-- Crear extensión si se necesita uuid/pgcrypto
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabla de Usuarios
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'companion', 'client')),
  companion_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Acompañantes (Companions)
CREATE TABLE IF NOT EXISTS companions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  height TEXT NOT NULL,
  city TEXT NOT NULL,
  tag TEXT NOT NULL,
  hourly INTEGER NOT NULL,
  image TEXT NOT NULL,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  languages JSONB NOT NULL DEFAULT '[]'::jsonb,
  bio TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Reservas (Bookings)
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  client_ref TEXT NOT NULL,
  companion_id TEXT NOT NULL REFERENCES companions(id) ON DELETE CASCADE,
  "when" TEXT NOT NULL,
  duration TEXT NOT NULL CHECK (duration IN ('1h', '2h', 'velada', 'noche')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Datos Semilla Iniciales
INSERT INTO companions (id, name, age, height, city, tag, hourly, image, available, languages, bio)
VALUES
  ('elena', 'Elena V.', 24, '1.75m', 'Madrid', 'Exclusiva', 450, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop', true, '["Español", "Inglés"]'::jsonb, 'Apasionada del arte contemporáneo y la alta gastronomía. Compañera ideal para eventos privados y cenas de gala.'),
  ('isabella', 'Isabella M.', 26, '1.78m', 'Barcelona', 'VIP', 550, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1000&auto=format&fit=crop', true, '["Español", "Inglés", "Italiano"]'::jsonb, 'Elegancia refinada y conversación culta. Especialista en acompañar en viajes de negocios y estancias de lujo.'),
  ('sofia', 'Sofía R.', 23, '1.70m', 'Madrid', 'Nueva', 400, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1000&auto=format&fit=crop', false, '["Español", "Francés"]'::jsonb, 'Espontánea, carismática y siempre elegante. Amante de la moda, la arquitectura y los viajes improvisados.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bookings (id, client_ref, companion_id, "when", duration, status)
VALUES
  ('B-4821', 'VIP #4821', 'elena', NOW() + INTERVAL '2 hours', '2h', 'confirmed'),
  ('B-4820', 'VIP #3392', 'isabella', NOW() + INTERVAL '6 hours', 'velada', 'pending'),
  ('B-4819', 'VIP #1104', 'sofia', NOW() + INTERVAL '26 hours', 'noche', 'confirmed'),
  ('B-4818', 'VIP #2210', 'elena', NOW() + INTERVAL '50 hours', '1h', 'cancelled')
ON CONFLICT (id) DO NOTHING;
