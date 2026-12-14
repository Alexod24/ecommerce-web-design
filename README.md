# La Base Cowork OS

Sistema de Gestión de Espacios, Reservas y Membresías (**CRM + Booking**) diseñado para un espacio de coworking en **Huancayo, Perú** (moneda: Soles `S/`).

## Stack Tecnológico
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Estilos:** Tailwind CSS + `lucide-react`
- **Base de Datos / Backend:** Supabase (PostgreSQL) vía `@supabase/supabase-js` con **fallback automático en memoria / `localStorage`** cuando no existen credenciales configuradas.

## Ejecución Local

```bash
npm install
npm run dev
```

*(En Windows PowerShell con política de ejecución restringida, puedes usar `npm.cmd install` y `npm.cmd run dev`.)*

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Conexión Opcional a Supabase
1. Ejecuta el script [`supabase/schema.sql`](supabase/schema.sql) en el SQL Editor de tu proyecto Supabase.
2. Copia `.env.local.example` a `.env.local` y completa:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
   ```
3. Reinicia el servidor de desarrollo. El indicador **Motor de Datos** en el sidebar cambiará automáticamente de `Local Seed` a `Supabase`.

## Guion Rápido para Demo en Vivo (45 segundos)
1. **Vista Cliente (0–18s):** Clic en **Reservar espacio** en *Sala Galena (Directorio)*. El bloque `14:00 – 16:00` muestra la alerta roja anti-cruces (`Conflicto de horario: Sala ocupada de 14:00 a 16:00`) y bloquea el botón. Cambia a `16:00 – 18:00`, activa **Usar crédito de membresía (S/ 0.00)** y confirma (descuenta 2 hrs de Carlos Mendoza y actualiza la grilla al instante).
2. **Vista Recepción / Staff (18–30s):** Cambia el rol en la barra superior a **Recepción / Staff** y presiona **Validar Check-in** en una reserva confirmada para pasarla a `En uso (Check-in)` en 1 clic.
3. **Vista Administrador (30–45s):** Cambia a **Administrador** para mostrar los 4 KPIs gerenciales (`65%`, `0.4%`, `80%`, `S/ 400`), los ingresos mensuales en `S/` y presiona **Enviar recordatorio** en las alertas de membresías por vencer.
