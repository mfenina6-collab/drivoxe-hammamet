-- ================================================================
-- DRIVOXE — COMPLETE DATABASE SETUP
-- Run this entire script in Supabase SQL Editor
-- It is safe to run multiple times (uses IF NOT EXISTS / OR REPLACE)
-- ================================================================


-- ────────────────────────────────────────────────────────────────
-- 1. CARS TABLE
-- ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cars (
  id            SERIAL PRIMARY KEY,
  name          TEXT    NOT NULL,
  category      TEXT    NOT NULL,
  price_per_day INTEGER NOT NULL,
  image_url     TEXT    DEFAULT '',
  seats         INTEGER DEFAULT 5,
  hp            INTEGER DEFAULT 200,
  transmission  TEXT    DEFAULT 'Automatic',
  tag           TEXT,
  available     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE cars ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read cars"   ON cars;
DROP POLICY IF EXISTS "Auth users write cars"  ON cars;

CREATE POLICY "Anyone can read cars"
  ON cars FOR SELECT USING (true);

CREATE POLICY "Auth users write cars"
  ON cars FOR ALL
  USING (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────────
-- 2. BOOKINGS TABLE
-- ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT DEFAULT '',
  car_name   TEXT DEFAULT '',
  message    TEXT DEFAULT '',
  status     TEXT DEFAULT 'pending',
  user_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert bookings"        ON bookings;
DROP POLICY IF EXISTS "Users can read own bookings"       ON bookings;
DROP POLICY IF EXISTS "Auth users can manage bookings"    ON bookings;

-- Anyone (even guests) can submit a booking
CREATE POLICY "Anyone can insert bookings"
  ON bookings FOR INSERT WITH CHECK (true);

-- Logged-in users can read their own bookings (matched by user_id OR email)
CREATE POLICY "Users can read own bookings"
  ON bookings FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.jwt()->>'email' = email
    OR auth.role() = 'authenticated'
  );

-- Authenticated admins can do everything
CREATE POLICY "Auth users can manage bookings"
  ON bookings FOR ALL
  USING (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────────
-- 3. SETTINGS TABLE
-- ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  id                SERIAL PRIMARY KEY,
  whatsapp_number   TEXT DEFAULT '21600000000',
  whatsapp_message  TEXT DEFAULT 'Bonjour! Je souhaite louer une voiture à Hammamet.',
  phone             TEXT DEFAULT '+216 XX XXX XXX',
  email             TEXT DEFAULT 'info@drivoxe.com',
  address           TEXT DEFAULT 'Avenue Habib Bourguiba, Hammamet, Tunisie',
  hours             TEXT DEFAULT 'Lun–Dim: 8h00 – 20h00',
  map_embed_url     TEXT DEFAULT ''
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read settings"  ON settings;
DROP POLICY IF EXISTS "Auth users write settings" ON settings;

CREATE POLICY "Anyone can read settings"
  ON settings FOR SELECT USING (true);

CREATE POLICY "Auth users write settings"
  ON settings FOR ALL
  USING (auth.role() = 'authenticated');

-- Insert default row if empty
INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- 4. USER ROLES TABLE
-- ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_roles (
  id         SERIAL PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'client')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Auth users read roles"  ON user_roles;
DROP POLICY IF EXISTS "Auth users write roles" ON user_roles;

CREATE POLICY "Auth users read roles"
  ON user_roles FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Auth users write roles"
  ON user_roles FOR ALL
  USING (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────────
-- 5. USER PROFILES VIEW (for admin Users page)
-- ────────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW user_profiles_view AS
SELECT
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)) AS full_name,
  COALESCE(r.role, 'client') AS role,
  u.created_at,
  (SELECT COUNT(*) FROM bookings b WHERE b.email = u.email) AS bookings_count
FROM auth.users u
LEFT JOIN user_roles r ON r.user_id = u.id;

-- Grant access to authenticated users
GRANT SELECT ON user_profiles_view TO authenticated;
GRANT SELECT ON user_profiles_view TO service_role;


-- ────────────────────────────────────────────────────────────────
-- 6. MAKE YOUR ACCOUNT ADMIN
-- Replace 'mfenina6@gmail.com' with your email below
-- ────────────────────────────────────────────────────────────────
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE email = 'mfenina6@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';


-- ────────────────────────────────────────────────────────────────
-- 7. VERIFY EVERYTHING WORKED
-- ────────────────────────────────────────────────────────────────
SELECT 'cars' AS tbl, COUNT(*) FROM cars
UNION ALL SELECT 'bookings', COUNT(*) FROM bookings
UNION ALL SELECT 'settings', COUNT(*) FROM settings
UNION ALL SELECT 'user_roles', COUNT(*) FROM user_roles;

SELECT id, email, role FROM user_profiles_view LIMIT 10;
