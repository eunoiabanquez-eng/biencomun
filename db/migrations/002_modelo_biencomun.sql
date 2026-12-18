-- Migración 002 · Modelo entidad-relación de biencomun (historia H10.2).
-- Crea las 7 tablas del dominio (incluyendo la relación N:M reports <-> tags vía report_tags)
-- con claves primarias, claves foráneas y restricciones NOT NULL, UNIQUE y CHECK.

DROP TABLE IF EXISTS tasks;

CREATE TABLE users (
  id             integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name      text        NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email          text        NOT NULL UNIQUE CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND char_length(email) <= 160),
  password_hash  text        NOT NULL CHECK (char_length(password_hash) >= 8),
  role           text        NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'moderator')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id             integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name           text        NOT NULL UNIQUE CHECK (char_length(trim(name)) BETWEEN 2 AND 80),
  slug           text        NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$' AND char_length(slug) <= 80),
  description    text        NOT NULL DEFAULT '' CHECK (char_length(description) <= 300),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reports (
  id             integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        integer       NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  category_id    integer       NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
  title          text          NOT NULL CHECK (char_length(trim(title)) BETWEEN 3 AND 120),
  description    text          NOT NULL CHECK (char_length(trim(description)) BETWEEN 10 AND 2000),
  status         text          NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'resolved')),
  latitude       numeric(9, 6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude      numeric(9, 6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  address        text          NOT NULL CHECK (char_length(trim(address)) BETWEEN 3 AND 255),
  created_at     timestamptz   NOT NULL DEFAULT now(),
  updated_at     timestamptz   NOT NULL DEFAULT now(),
  CHECK (updated_at >= created_at)
);

CREATE TABLE evidences (
  id             integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id      integer     NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
  image_url      text        NOT NULL CHECK (char_length(trim(image_url)) BETWEEN 10 AND 500),
  mime_type      text        NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes     integer     NOT NULL CHECK (size_bytes BETWEEN 1 AND 5242880),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE moderation_history (
  id              integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id       integer     NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
  moderator_id    integer     NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  previous_status text        NOT NULL CHECK (previous_status IN ('pending', 'approved', 'rejected', 'resolved')),
  new_status      text        NOT NULL CHECK (new_status IN ('pending', 'approved', 'rejected', 'resolved')),
  notes           text        NOT NULL DEFAULT '' CHECK (char_length(notes) <= 500),
  reviewed_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (previous_status <> new_status)
);

CREATE TABLE tags (
  id             integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name           text        NOT NULL UNIQUE CHECK (char_length(trim(name)) BETWEEN 2 AND 60),
  slug           text        NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$' AND char_length(slug) <= 60),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE report_tags (
  report_id      integer     NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
  tag_id         integer     NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
  assigned_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (report_id, tag_id)
);