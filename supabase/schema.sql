-- ============================================================================
-- La Base Cowork OS — Esquema PostgreSQL para Supabase
-- Espacio de Coworking en Huancayo, Perú (Moneda: Soles PEN / S/)
-- ============================================================================

-- Extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABLA: espacios
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.espacios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('sala_reunion', 'escritorio', 'oficina', 'auditorio')),
  capacidad INTEGER NOT NULL CHECK (capacidad > 0),
  tarifa_hora NUMERIC(10, 2) NOT NULL CHECK (tarifa_hora >= 0),
  estado TEXT NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible', 'mantenimiento')),
  ubicacion TEXT DEFAULT 'Piso Principal',
  equipamiento TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. TABLA: clientes
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefono TEXT,
  plan_membresia TEXT NOT NULL DEFAULT 'Ninguno' CHECK (plan_membresia IN ('Ninguno', 'Plan Flex', 'Plan Pro')),
  horas_credito_restantes INTEGER NOT NULL DEFAULT 0 CHECK (horas_credito_restantes >= 0),
  fecha_vencimiento DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. TABLA: reservas
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reservas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  espacio_id UUID NOT NULL REFERENCES public.espacios(id) ON DELETE RESTRICT,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE RESTRICT,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  monto_total NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (monto_total >= 0),
  uso_credito BOOLEAN NOT NULL DEFAULT FALSE,
  metodo_pago TEXT NOT NULL DEFAULT 'Yape Verificado'
    CHECK (metodo_pago IN ('Crédito Plan Pro', 'Yape Verificado', 'Plin Verificado')),
  estado TEXT NOT NULL DEFAULT 'confirmada'
    CHECK (estado IN ('confirmada', 'check_in', 'completada', 'cancelada')),
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_reservas_rango_valido CHECK (hora_fin > hora_inicio)
);

-- Índices para acelerar validaciones anti-cruces y consultas del día
CREATE INDEX IF NOT EXISTS idx_reservas_espacio_fecha
  ON public.reservas (espacio_id, fecha)
  WHERE estado <> 'cancelada';

CREATE INDEX IF NOT EXISTS idx_reservas_cliente
  ON public.reservas (cliente_id, fecha);

CREATE INDEX IF NOT EXISTS idx_clientes_vencimiento
  ON public.clientes (fecha_vencimiento)
  WHERE plan_membresia <> 'Ninguno';

-- ============================================================================
-- 4. FUNCIÓN DE VALIDACIÓN ANTI-CRUCES (INTEGRIDAD EN BASE DE DATOS)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.verificar_cruce_reserva()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.estado = 'cancelada' THEN
    RETURN NEW;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.reservas r
    WHERE r.espacio_id = NEW.espacio_id
      AND r.fecha = NEW.fecha
      AND r.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      AND r.estado IN ('confirmada', 'check_in')
      AND (NEW.hora_inicio < r.hora_fin AND NEW.hora_fin > r.hora_inicio)
  ) THEN
    RAISE EXCEPTION 'Conflicto de horario: el espacio ya cuenta con una reserva activa en ese rango.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_verificar_cruce_reserva ON public.reservas;
CREATE TRIGGER trg_verificar_cruce_reserva
  BEFORE INSERT OR UPDATE ON public.reservas
  FOR EACH ROW
  EXECUTE FUNCTION public.verificar_cruce_reserva();

-- ============================================================================
-- 5. SEGURIDAD: ROW LEVEL SECURITY (RLS) Y CONSULTAS PARAMETRIZADAS
-- ============================================================================
-- Nota de arquitectura:
-- Todas las operaciones desde el cliente Next.js usan el SDK oficial
-- `@supabase/supabase-js` (PostgREST con consultas parametrizadas que previenen
-- SQL Injection). En producción se habilita RLS por rol autenticado (JWT).

ALTER TABLE public.espacios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;

-- Ejemplo de políticas RLS para producción / demo controlada:
-- 1) Lectura pública de espacios disponibles para el catálogo
DROP POLICY IF EXISTS "espacios_select_all" ON public.espacios;
CREATE POLICY "espacios_select_all"
  ON public.espacios FOR SELECT
  USING (true);

-- 2) Clientes ven sus propios datos; Staff/Admin ven todos (via claim app_role)
DROP POLICY IF EXISTS "clientes_select_demo" ON public.clientes;
CREATE POLICY "clientes_select_demo"
  ON public.clientes FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "clientes_update_demo" ON public.clientes;
CREATE POLICY "clientes_update_demo"
  ON public.clientes FOR UPDATE
  USING (true)
  WITH CHECK (horas_credito_restantes >= 0);

-- 3) Reservas: lectura para validar disponibilidad y creación/check-in
DROP POLICY IF EXISTS "reservas_select_demo" ON public.reservas;
CREATE POLICY "reservas_select_demo"
  ON public.reservas FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "reservas_insert_demo" ON public.reservas;
CREATE POLICY "reservas_insert_demo"
  ON public.reservas FOR INSERT
  WITH CHECK (hora_fin > hora_inicio);

DROP POLICY IF EXISTS "reservas_update_demo" ON public.reservas;
CREATE POLICY "reservas_update_demo"
  ON public.reservas FOR UPDATE
  USING (true);

-- ============================================================================
-- 6. DATOS SEED INICIALES (HUANCAYO, PERÚ)
-- ============================================================================
INSERT INTO public.espacios (id, nombre, tipo, capacidad, tarifa_hora, estado, ubicacion, equipamiento)
VALUES
  ('11111111-1111-1111-1111-111111111101', 'Sala Galena (Directorio)', 'sala_reunion', 8, 45.00, 'disponible', 'Piso 8 · Vista Av. Giráldez', ARRAY['Smart TV 65" 4K', 'Pizarra acrílica', 'Wi-Fi Fibra 500 Mbps', 'Café de cortesía']),
  ('11111111-1111-1111-1111-111111111102', 'Sala Mantaro (Reuniones)', 'sala_reunion', 4, 30.00, 'disponible', 'Piso 8 · Ala Norte', ARRAY['Monitor 43" HDMI', 'Cámara Videoconferencia', 'Wi-Fi Fibra 500 Mbps']),
  ('11111111-1111-1111-1111-111111111103', 'Zona Cowork Compartida', 'escritorio', 15, 12.00, 'disponible', 'Piso 7 · Open Space', ARRAY['Escritorios ergonómicos', 'Tomas USB-C', 'Cabinas de llamada', 'Café ilimitado']),
  ('11111111-1111-1111-1111-111111111104', 'Auditorio Piso 10', 'auditorio', 40, 120.00, 'disponible', 'Piso 10 · Terraza Panorámica', ARRAY['Proyector Láser HD', 'Audio Bose + 2 Micrófonos', 'Aire Acondicionado', 'Streaming Ready'])
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.clientes (id, nombre, email, telefono, plan_membresia, horas_credito_restantes, fecha_vencimiento)
VALUES
  ('22222222-2222-2222-2222-222222222201', 'Carlos Mendoza', 'carlos.mendoza@andesdev.pe', '+51 964 218 401', 'Plan Pro', 4, CURRENT_DATE + INTERVAL '18 days'),
  ('22222222-2222-2222-2222-222222222202', 'Lucía Quispe', 'lucia.quispe@wankaconsulting.pe', '+51 964 510 882', 'Plan Pro', 2, CURRENT_DATE + INTERVAL '2 days'),
  ('22222222-2222-2222-2222-222222222203', 'Diego Rojas', 'diego.rojas@estudiojuridicohy.pe', '+51 954 331 904', 'Plan Flex', 1, CURRENT_DATE + INTERVAL '3 days'),
  ('22222222-2222-2222-2222-222222222204', 'Valeria Palacios', 'valeria.palacios@mantarostudio.pe', '+51 964 772 119', 'Plan Pro', 6, CURRENT_DATE + INTERVAL '5 days'),
  ('22222222-2222-2222-2222-222222222205', 'Renato Huamán', 'renato.huaman@agrojunin.pe', '+51 942 885 310', 'Ninguno', 0, NULL)
ON CONFLICT (id) DO NOTHING;

-- Reservas precargadas para HOY (incluyendo 14:00 - 16:00 en Sala Galena para demo anti-cruces)
INSERT INTO public.reservas (id, espacio_id, cliente_id, fecha, hora_inicio, hora_fin, monto_total, uso_credito, metodo_pago, estado, notas)
VALUES
  ('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111103', '22222222-2222-2222-2222-222222222203', CURRENT_DATE, '09:00', '12:00', 36.00, FALSE, 'Yape Verificado', 'check_in', 'Jornada de trabajo individual'),
  ('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111102', '22222222-2222-2222-2222-222222222202', CURRENT_DATE, '10:30', '12:30', 0.00, TRUE, 'Crédito Plan Pro', 'confirmada', 'Reunión con clientes de Lima'),
  ('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222204', CURRENT_DATE, '14:00', '16:00', 90.00, FALSE, 'Plin Verificado', 'confirmada', 'Directorio trimestral Mantaro Studio'),
  ('33333333-3333-3333-3333-333333333304', '11111111-1111-1111-1111-111111111104', '22222222-2222-2222-2222-222222222205', CURRENT_DATE, '17:00', '19:00', 240.00, FALSE, 'Yape Verificado', 'confirmada', 'Presentación AgroJunín Export')
ON CONFLICT (id) DO NOTHING;
