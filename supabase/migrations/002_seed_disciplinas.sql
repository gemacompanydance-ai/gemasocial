-- Seed de las 17 disciplinas predefinidas
INSERT INTO disciplinas (nombre) VALUES
  ('Ballet Clásico'),
  ('Danza Contemporánea'),
  ('Jazz'),
  ('Hip Hop'),
  ('Salsa'),
  ('Bachata'),
  ('Tango'),
  ('Flamenco'),
  ('Danza Árabe'),
  ('Acrobacia'),
  ('Yoga'),
  ('Pilates'),
  ('Ritmos Latinos'),
  ('Danza Folklórica'),
  ('Tap'),
  ('Lírica'),
  ('Danza Urbana')
ON CONFLICT (nombre) DO NOTHING;
