-- Seed data: "Sagarmatha-1", a fictional 3-stage Nepalese orbital launch vehicle.
-- Sagarmatha is the Nepali name for Mount Everest.

INSERT INTO rockets (
    slug, name, tagline, country,
    total_height_m, max_diameter_m, payload_kg,
    primary_color, secondary_color, accent_color
) VALUES (
    'sagarmatha-1',
    'Sagarmatha-1',
    'Nepal''s first orbital launch vehicle concept',
    'Nepal',
    24.0, 1.4, 320.0,
    '#DC143C', '#003893', '#FFFFFF'
)
ON CONFLICT (slug) DO UPDATE SET
    name            = EXCLUDED.name,
    tagline         = EXCLUDED.tagline,
    total_height_m  = EXCLUDED.total_height_m,
    max_diameter_m  = EXCLUDED.max_diameter_m,
    payload_kg      = EXCLUDED.payload_kg,
    primary_color   = EXCLUDED.primary_color,
    secondary_color = EXCLUDED.secondary_color,
    accent_color    = EXCLUDED.accent_color;

INSERT INTO stages (
    rocket_id, stage_number, name, height_m, diameter_m,
    engine_count, engine_name, fuel_type, thrust_kn, color
)
SELECT r.id, s.stage_number, s.name, s.height_m, s.diameter_m,
       s.engine_count, s.engine_name, s.fuel_type, s.thrust_kn, s.color
FROM (VALUES
    (1, 'Booster Stage',  12.0, 1.4, 4, 'Bhairav-1', 'RP-1 / LOX',      800.0, '#DC143C'),
    (2, 'Second Stage',    6.0, 1.2, 1, 'Bhairav-2', 'RP-1 / LOX',       90.0, '#FFFFFF'),
    (3, 'Upper Stage',     3.0, 1.0, 1, 'Garuda-K',  'Hypergolic',       22.0, '#003893')
) AS s(stage_number, name, height_m, diameter_m, engine_count, engine_name, fuel_type, thrust_kn, color)
CROSS JOIN (SELECT id FROM rockets WHERE slug = 'sagarmatha-1') AS r
ON CONFLICT (rocket_id, stage_number) DO UPDATE SET
    name         = EXCLUDED.name,
    height_m     = EXCLUDED.height_m,
    diameter_m   = EXCLUDED.diameter_m,
    engine_count = EXCLUDED.engine_count,
    engine_name  = EXCLUDED.engine_name,
    fuel_type    = EXCLUDED.fuel_type,
    thrust_kn    = EXCLUDED.thrust_kn,
    color        = EXCLUDED.color;
