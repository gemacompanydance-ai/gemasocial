-- Tabla de disciplinas
CREATE TABLE IF NOT EXISTS disciplinas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de alumnos
CREATE TABLE IF NOT EXISTS alumnos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  email TEXT UNIQUE,
  telefono TEXT,
  telefono_secundario TEXT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Relación alumno-disciplinas
CREATE TABLE IF NOT EXISTS alumno_disciplinas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alumno_id UUID NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE,
  disciplina_id UUID NOT NULL REFERENCES disciplinas(id) ON DELETE CASCADE,
  UNIQUE(alumno_id, disciplina_id)
);

-- Registros mensuales
CREATE TABLE IF NOT EXISTS registros_mes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alumno_id UUID NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE,
  mes INTEGER NOT NULL CHECK (mes >= 1 AND mes <= 12),
  año INTEGER NOT NULL CHECK (año >= 2020),
  monto DECIMAL(10,2) NOT NULL DEFAULT 0,
  abono DECIMAL(10,2) NOT NULL DEFAULT 0,
  estado TEXT GENERATED ALWAYS AS (
    CASE
      WHEN abono >= monto AND monto > 0 THEN 'Pagado'
      WHEN abono > 0 THEN 'Parcial'
      ELSE 'Pendiente'
    END
  ) STORED,
  creado_en TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(alumno_id, mes, año)
);

-- Recibos
CREATE TABLE IF NOT EXISTS recibos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registro_mes_id UUID NOT NULL REFERENCES registros_mes(id) ON DELETE CASCADE,
  numero_recibo TEXT UNIQUE NOT NULL,
  enviado BOOLEAN DEFAULT false,
  fecha_envio TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_registros_mes_periodo ON registros_mes(mes, año);
CREATE INDEX IF NOT EXISTS idx_registros_mes_alumno ON registros_mes(alumno_id);
CREATE INDEX IF NOT EXISTS idx_alumno_disciplinas_alumno ON alumno_disciplinas(alumno_id);
CREATE INDEX IF NOT EXISTS idx_alumnos_activo ON alumnos(activo);

-- Row Level Security
ALTER TABLE disciplinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE alumnos ENABLE ROW LEVEL SECURITY;
ALTER TABLE alumno_disciplinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE registros_mes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recibos ENABLE ROW LEVEL SECURITY;

-- Políticas: solo usuarios autenticados
CREATE POLICY "Authenticated can read disciplinas" ON disciplinas
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access alumnos" ON alumnos
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access alumno_disciplinas" ON alumno_disciplinas
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access registros_mes" ON registros_mes
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access recibos" ON recibos
  FOR ALL USING (auth.role() = 'authenticated');
