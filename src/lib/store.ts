import {
  buildSeedClientes,
  buildSeedReservas,
  getLocalDateString,
  SEED_ESPACIOS,
} from "@/lib/seed";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type {
  Cliente,
  Espacio,
  MetodoPago,
  Reserva,
  ReservaEstado,
} from "@/types/cowork";

const STORAGE_KEY = "labase_cowork_os_v1";

export interface CoworkState {
  espacios: Espacio[];
  clientes: Cliente[];
  reservas: Reserva[];
  source: "supabase" | "local";
}

export interface CreateReservaInput {
  espacio_id: string;
  cliente_id: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  monto_total: number;
  uso_credito: boolean;
  metodo_pago: MetodoPago;
  horasConsumidas: number;
  notas?: string;
}

/**
 * Normaliza horas "14:00:00" -> "14:00"
 */
export function normalizeTime(time: string): string {
  return time.slice(0, 5);
}

/**
 * Convierte "HH:MM" a minutos desde medianoche.
 */
export function timeToMinutes(time: string): number {
  const [h, m] = normalizeTime(time).split(":").map(Number);
  return h * 60 + m;
}

/**
 * Calcula la duración en horas decimales entre dos horarios.
 */
export function calculateDurationHours(
  horaInicio: string,
  horaFin: string
): number {
  const diff = timeToMinutes(horaFin) - timeToMinutes(horaInicio);
  return diff > 0 ? diff / 60 : 0;
}

/**
 * Regla de negocio 1 (Anti-cruces):
 * Retorna la reserva activa que se cruza con el rango solicitado, o null si está libre.
 */
export function findScheduleConflict(
  reservas: Reserva[],
  espacioId: string,
  fecha: string,
  horaInicio: string,
  horaFin: string
): Reserva | null {
  const startMin = timeToMinutes(horaInicio);
  const endMin = timeToMinutes(horaFin);
  if (endMin <= startMin) return null;

  return (
    reservas.find((r) => {
      if (r.espacio_id !== espacioId) return false;
      if (r.fecha !== fecha) return false;
      if (r.estado === "cancelada" || r.estado === "completada") return false;

      const existingStart = timeToMinutes(r.hora_inicio);
      const existingEnd = timeToMinutes(r.hora_fin);
      return startMin < existingEnd && endMin > existingStart;
    }) ?? null
  );
}

/**
 * Formatea un monto en Soles peruanos.
 */
export function formatPEN(amount: number): string {
  return `S/ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Calcula días restantes hasta la fecha de vencimiento (YYYY-MM-DD).
 */
export function getDaysUntil(dateStr: string | null, todayStr: string): number | null {
  if (!dateStr) return null;
  const [ty, tm, td] = todayStr.split("-").map(Number);
  const [dy, dm, dd] = dateStr.split("-").map(Number);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const targetUtc = Date.UTC(dy, dm - 1, dd);
  return Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

function readLocalState(today: string): CoworkState {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          espacios?: Espacio[];
          clientes?: Cliente[];
          reservas?: Reserva[];
          seedDate?: string;
        };
        if (
          parsed.seedDate === today &&
          Array.isArray(parsed.espacios) &&
          Array.isArray(parsed.clientes) &&
          Array.isArray(parsed.reservas)
        ) {
          return {
            espacios: parsed.espacios,
            clientes: parsed.clientes,
            reservas: parsed.reservas,
            source: "local",
          };
        }
      }
    } catch {
      // Si localStorage falla o está corrupto, regeneramos seed
    }
  }

  const initial: CoworkState = {
    espacios: SEED_ESPACIOS,
    clientes: buildSeedClientes(today),
    reservas: buildSeedReservas(today),
    source: "local",
  };
  saveLocalState(initial, today);
  return initial;
}

export function saveLocalState(state: CoworkState, today: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        espacios: state.espacios,
        clientes: state.clientes,
        reservas: state.reservas,
        seedDate: today,
      })
    );
  } catch {
    // Silencioso en modo incógnito restringido
  }
}

export function resetLocalDemoState(): CoworkState {
  const today = getLocalDateString(0);
  const fresh: CoworkState = {
    espacios: SEED_ESPACIOS,
    clientes: buildSeedClientes(today),
    reservas: buildSeedReservas(today),
    source: "local",
  };
  saveLocalState(fresh, today);
  return fresh;
}

/**
 * Carga inicial: intenta Supabase si existen credenciales; de lo contrario usa
 * automáticamente el fallback local con datos seed realistas.
 */
export async function loadCoworkState(): Promise<CoworkState> {
  const today = getLocalDateString(0);
  const supabase = getSupabaseClient();

  if (!supabase || !isSupabaseConfigured) {
    return readLocalState(today);
  }

  try {
    const [espaciosRes, clientesRes, reservasRes] = await Promise.all([
      supabase.from("espacios").select("*").order("nombre"),
      supabase.from("clientes").select("*").order("nombre"),
      supabase.from("reservas").select("*").order("hora_inicio"),
    ]);

    if (
      espaciosRes.error ||
      clientesRes.error ||
      reservasRes.error ||
      !espaciosRes.data?.length
    ) {
      return readLocalState(today);
    }

    const espacios: Espacio[] = espaciosRes.data.map((e) => ({
      id: String(e.id),
      nombre: String(e.nombre),
      tipo: e.tipo as Espacio["tipo"],
      capacidad: Number(e.capacidad),
      tarifa_hora: Number(e.tarifa_hora),
      estado: e.estado as Espacio["estado"],
      ubicacion: String(e.ubicacion ?? "Sede Huancayo"),
      equipamiento: Array.isArray(e.equipamiento) ? e.equipamiento : [],
    }));

    const clientes: Cliente[] = clientesRes.data.map((c) => ({
      id: String(c.id),
      nombre: String(c.nombre),
      email: String(c.email),
      telefono: String(c.telefono ?? "+51 964 000 000"),
      plan_membresia: c.plan_membresia as Cliente["plan_membresia"],
      horas_credito_restantes: Number(c.horas_credito_restantes ?? 0),
      fecha_vencimiento: c.fecha_vencimiento ? String(c.fecha_vencimiento) : null,
    }));

    const reservas: Reserva[] = reservasRes.data.map((r) => ({
      id: String(r.id),
      espacio_id: String(r.espacio_id),
      cliente_id: String(r.cliente_id),
      fecha: String(r.fecha),
      hora_inicio: normalizeTime(String(r.hora_inicio)),
      hora_fin: normalizeTime(String(r.hora_fin)),
      monto_total: Number(r.monto_total ?? 0),
      uso_credito: Boolean(r.uso_credito),
      metodo_pago: (r.metodo_pago as MetodoPago) ?? "Yape Verificado",
      estado: r.estado as ReservaEstado,
      notas: r.notas ? String(r.notas) : undefined,
    }));

    return {
      espacios,
      clientes,
      reservas,
      source: "supabase",
    };
  } catch {
    return readLocalState(today);
  }
}

/**
 * Crea una nueva reserva y descuenta horas de crédito si corresponde.
 */
export async function persistCreateReserva(
  currentState: CoworkState,
  input: CreateReservaInput
): Promise<{ reserva: Reserva; nextState: CoworkState }> {
  const today = getLocalDateString(0);
  const newId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `res-${Date.now()}`;

  const newReserva: Reserva = {
    id: newId,
    espacio_id: input.espacio_id,
    cliente_id: input.cliente_id,
    fecha: input.fecha,
    hora_inicio: normalizeTime(input.hora_inicio),
    hora_fin: normalizeTime(input.hora_fin),
    monto_total: input.monto_total,
    uso_credito: input.uso_credito,
    metodo_pago: input.metodo_pago,
    estado: "confirmada",
    notas: input.notas,
  };

  const updatedClientes = currentState.clientes.map((c) => {
    if (c.id !== input.cliente_id || !input.uso_credito) return c;
    return {
      ...c,
      horas_credito_restantes: Math.max(
        0,
        c.horas_credito_restantes - Math.ceil(input.horasConsumidas)
      ),
    };
  });

  if (currentState.source === "supabase") {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("reservas")
          .insert({
            espacio_id: newReserva.espacio_id,
            cliente_id: newReserva.cliente_id,
            fecha: newReserva.fecha,
            hora_inicio: newReserva.hora_inicio,
            hora_fin: newReserva.hora_fin,
            monto_total: newReserva.monto_total,
            uso_credito: newReserva.uso_credito,
            metodo_pago: newReserva.metodo_pago,
            estado: newReserva.estado,
            notas: newReserva.notas ?? null,
          })
          .select()
          .single();

        if (!error && data) {
          newReserva.id = String(data.id);
        }

        if (input.uso_credito) {
          const updatedClient = updatedClientes.find(
            (c) => c.id === input.cliente_id
          );
          if (updatedClient) {
            await supabase
              .from("clientes")
              .update({
                horas_credito_restantes: updatedClient.horas_credito_restantes,
              })
              .eq("id", input.cliente_id);
          }
        }
      } catch {
        // Mantiene actualización optimista para la demo en vivo
      }
    }
  }

  const nextState: CoworkState = {
    ...currentState,
    clientes: updatedClientes,
    reservas: [...currentState.reservas, newReserva],
  };

  if (nextState.source === "local") {
    saveLocalState(nextState, today);
  }

  return { reserva: newReserva, nextState };
}

/**
 * Actualiza el estado de una reserva (ej. Validar Check-in: confirmada -> check_in).
 */
export async function persistUpdateReservaEstado(
  currentState: CoworkState,
  reservaId: string,
  nuevoEstado: ReservaEstado
): Promise<CoworkState> {
  const today = getLocalDateString(0);

  if (currentState.source === "supabase") {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase
          .from("reservas")
          .update({ estado: nuevoEstado })
          .eq("id", reservaId);
      } catch {
        // Fallback optimista
      }
    }
  }

  const nextState: CoworkState = {
    ...currentState,
    reservas: currentState.reservas.map((r) =>
      r.id === reservaId ? { ...r, estado: nuevoEstado } : r
    ),
  };

  if (nextState.source === "local") {
    saveLocalState(nextState, today);
  }

  return nextState;
}
