-- Schema for the Nepalese Rocket project.
-- A "rocket" is a launch vehicle made of ordered "stages".
-- The frontend renders the 3D model entirely from this data, so the
-- geometry is data-driven rather than hard-coded in the client.

CREATE TABLE IF NOT EXISTS rockets (
    id              SERIAL PRIMARY KEY,
    slug            TEXT UNIQUE NOT NULL,
    name            TEXT NOT NULL,
    tagline         TEXT,
    country         TEXT NOT NULL DEFAULT 'Nepal',
    total_height_m  NUMERIC(6, 2) NOT NULL,
    max_diameter_m  NUMERIC(5, 2) NOT NULL,
    payload_kg      NUMERIC(8, 2),
    primary_color   TEXT NOT NULL DEFAULT '#DC143C', -- crimson (flag red)
    secondary_color TEXT NOT NULL DEFAULT '#003893', -- flag blue
    accent_color    TEXT NOT NULL DEFAULT '#FFFFFF',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stages (
    id            SERIAL PRIMARY KEY,
    rocket_id     INTEGER NOT NULL REFERENCES rockets(id) ON DELETE CASCADE,
    stage_number  INTEGER NOT NULL,
    name          TEXT NOT NULL,
    height_m      NUMERIC(6, 2) NOT NULL,
    diameter_m    NUMERIC(5, 2) NOT NULL,
    engine_count  INTEGER NOT NULL DEFAULT 1,
    engine_name   TEXT,
    fuel_type     TEXT,
    thrust_kn     NUMERIC(9, 2),
    color         TEXT,
    UNIQUE (rocket_id, stage_number)
);

CREATE INDEX IF NOT EXISTS idx_stages_rocket_id ON stages (rocket_id);
