-- =====================================================================
-- SholatKu - Database Schema (PostgreSQL 13+)
-- =====================================================================
-- This file assumes the target database already exists (created by
-- `npm run db:migrate`, which handles `CREATE DATABASE` separately since
-- PostgreSQL does not allow it inside a multi-statement/transactional
-- script). To run manually instead:
--   createdb sholatku
--   psql -d sholatku -f database/schema.sql
-- =====================================================================

-- ---------------------------------------------------------------------
-- Helper trigger: keeps `updated_at` fresh on every UPDATE
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------
-- USERS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                SERIAL PRIMARY KEY,
  name              VARCHAR(100)  NOT NULL,
  email             VARCHAR(150)  NOT NULL UNIQUE,
  password          VARCHAR(255)  NULL, -- bcrypt hash, NULL for OAuth-only accounts
  google_id         VARCHAR(100)  NULL UNIQUE,
  avatar_url        VARCHAR(255)  NULL,
  role              VARCHAR(10)   NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_active         SMALLINT      NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  email_verified_at TIMESTAMP     NULL,
  last_login_at     TIMESTAMP     NULL,
  created_at        TIMESTAMP     NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMP     NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- SETTINGS (1-1 with users; app preferences)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  id                    SERIAL PRIMARY KEY,
  user_id               INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  theme                 VARCHAR(10)  NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  language              VARCHAR(2)   NOT NULL DEFAULT 'id' CHECK (language IN ('id', 'en')),
  time_format           VARCHAR(2)   NOT NULL DEFAULT '24' CHECK (time_format IN ('12', '24')),
  calculation_method    SMALLINT     NOT NULL DEFAULT 20, -- Aladhan method id (20 = Kemenag RI)
  asr_madhab            VARCHAR(10)  NOT NULL DEFAULT 'shafii' CHECK (asr_madhab IN ('shafii', 'hanafi')),
  default_province      VARCHAR(100) NULL,
  default_city          VARCHAR(100) NULL,
  default_district      VARCHAR(100) NULL,
  default_latitude      DECIMAL(10,7) NULL,
  default_longitude     DECIMAL(10,7) NULL,
  notification_enabled  SMALLINT     NOT NULL DEFAULT 1 CHECK (notification_enabled IN (0, 1)),
  reminder_minutes      SMALLINT     NOT NULL DEFAULT 10,
  adzan_sound           VARCHAR(100) NOT NULL DEFAULT 'default',
  adzan_volume          SMALLINT     NOT NULL DEFAULT 80,
  created_at            TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMP    NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_settings_updated_at ON settings;
CREATE TRIGGER trg_settings_updated_at BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- PRAYERS (cached daily schedule per location, avoids hammering the API)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prayers (
  id           SERIAL PRIMARY KEY,
  latitude     DECIMAL(10,7) NOT NULL,
  longitude    DECIMAL(10,7) NOT NULL,
  method       SMALLINT      NOT NULL DEFAULT 20,
  date         DATE          NOT NULL,
  fajr         TIME          NOT NULL,
  sunrise      TIME          NOT NULL,
  dhuhr        TIME          NOT NULL,
  asr          TIME          NOT NULL,
  maghrib      TIME          NOT NULL,
  isha         TIME          NOT NULL,
  hijri_date   VARCHAR(50)   NULL,
  created_at   TIMESTAMP     NOT NULL DEFAULT NOW(),
  UNIQUE (latitude, longitude, method, date)
);

-- ---------------------------------------------------------------------
-- PRAYER LOGS (user's personal sholat tracker - optional feature hook)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prayer_logs (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prayer_name  VARCHAR(10) NOT NULL CHECK (prayer_name IN ('subuh', 'dzuhur', 'ashar', 'maghrib', 'isya')),
  prayer_date  DATE NOT NULL,
  status       VARCHAR(10) NOT NULL DEFAULT 'ontime' CHECK (status IN ('ontime', 'late', 'missed')),
  created_at   TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, prayer_name, prayer_date)
);

-- ---------------------------------------------------------------------
-- DUAS (Doa harian)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS duas (
  id            SERIAL PRIMARY KEY,
  category      VARCHAR(100) NOT NULL, -- e.g. sebelum-makan, sesudah-makan, sebelum-tidur
  title         VARCHAR(150) NOT NULL,
  arabic        TEXT NOT NULL,
  latin         TEXT NOT NULL,
  translation_id TEXT NOT NULL,
  source        VARCHAR(255) NULL, -- reference / hadith source
  order_index   SMALLINT NOT NULL DEFAULT 0,
  is_active     SMALLINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_by    INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_duas_category ON duas(category);

DROP TRIGGER IF EXISTS trg_duas_updated_at ON duas;
CREATE TRIGGER trg_duas_updated_at BEFORE UPDATE ON duas
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- DZIKIR
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dzikir (
  id             SERIAL PRIMARY KEY,
  category       VARCHAR(20) NOT NULL CHECK (category IN ('pagi', 'petang', 'setelah-sholat', 'umum')),
  arabic         TEXT NOT NULL,
  latin          TEXT NOT NULL,
  translation_id TEXT NOT NULL,
  repeat_count   SMALLINT NOT NULL DEFAULT 1,
  order_index    SMALLINT NOT NULL DEFAULT 0,
  is_active      SMALLINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_dzikir_category ON dzikir(category);

DROP TRIGGER IF EXISTS trg_dzikir_updated_at ON dzikir;
CREATE TRIGGER trg_dzikir_updated_at BEFORE UPDATE ON dzikir
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- BOOKMARKS (Quran ayat bookmarks, per user)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookmarks (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  surah_number  SMALLINT NOT NULL,
  surah_name    VARCHAR(100) NOT NULL,
  ayat_number   SMALLINT NOT NULL,
  note          VARCHAR(255) NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, surah_number, ayat_number)
);

-- ---------------------------------------------------------------------
-- ARTICLES (Artikel Islami)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS articles (
  id            SERIAL PRIMARY KEY,
  author_id     INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
  title         VARCHAR(255) NOT NULL,
  slug          VARCHAR(255) NOT NULL UNIQUE,
  excerpt       VARCHAR(500) NULL,
  content       TEXT NOT NULL,
  cover_image   VARCHAR(255) NULL,
  category      VARCHAR(100) NOT NULL DEFAULT 'umum',
  tags          VARCHAR(255) NULL,
  status        VARCHAR(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  views         INTEGER NOT NULL DEFAULT 0,
  published_at  TIMESTAMP NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);

DROP TRIGGER IF EXISTS trg_articles_updated_at ON articles;
CREATE TRIGGER trg_articles_updated_at BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- ANNOUNCEMENTS (Pengumuman, managed by admin)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS announcements (
  id            SERIAL PRIMARY KEY,
  admin_id      INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
  title         VARCHAR(255) NOT NULL,
  message       TEXT NOT NULL,
  is_active     SMALLINT NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  starts_at     TIMESTAMP NULL,
  ends_at       TIMESTAMP NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- NOTIFICATIONS (sent to users; admin broadcast or system generated)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NULL REFERENCES users(id) ON DELETE CASCADE, -- NULL = broadcast to all users
  sender_id     INTEGER NULL REFERENCES users(id) ON DELETE SET NULL, -- admin who sent it, NULL = system
  title         VARCHAR(255) NOT NULL,
  body          TEXT NOT NULL,
  type          VARCHAR(20) NOT NULL DEFAULT 'system' CHECK (type IN ('prayer', 'announcement', 'system', 'admin')),
  is_read       SMALLINT NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- ---------------------------------------------------------------------
-- ISLAMIC EVENTS (Kalender Islam - hari besar, puasa sunnah/wajib, dsb)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS islamic_events (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  hijri_day     SMALLINT NOT NULL,
  hijri_month   SMALLINT NOT NULL,
  type          VARCHAR(20) NOT NULL CHECK (type IN ('hari-besar', 'puasa-sunnah', 'puasa-wajib', 'tasyrik', 'lainnya')),
  description   VARCHAR(500) NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- REFRESH TOKENS (JWT refresh token store, allows revocation)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash    VARCHAR(255) NOT NULL,
  expires_at    TIMESTAMP NOT NULL,
  revoked_at    TIMESTAMP NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =====================================================================
-- Seed: default admin (password: Admin123! -- change after first login)
-- Hash generated with bcrypt rounds=10 for 'Admin123!'
-- =====================================================================
INSERT INTO users (name, email, password, role, is_active, email_verified_at)
VALUES ('Administrator', 'admin@sholatku.app', '$2b$12$KMvrAWJ42vXrWwt5PV9fD.IgmrvFjRd2JMxShRPtaqMXfhi.Cl.s2', 'admin', 1, NOW())
ON CONFLICT (email) DO NOTHING;

-- Seed a default settings row for admin
INSERT INTO settings (user_id)
SELECT id FROM users WHERE email = 'admin@sholatku.app'
ON CONFLICT (user_id) DO NOTHING;
