export type UserRole = "cliente" | "recepcion" | "admin";

export type EspacioTipo =
  | "sala_reunion"
  | "escritorio"
  | "oficina"
  | "auditorio";

export type EspacioEstado = "disponible" | "mantenimiento";

export type PlanMembresia = "Ninguno" | "Plan Flex" | "Plan Pro";

export type ReservaEstado =
  | "confirmada"
  | "check_in"
  | "completada"
  | "cancelada";

export type MetodoPago =
  | "Crédito Plan Pro"
  | "Yape Verificado"
  | "Plin Verificado";

export interface Espacio {
  id: string;
  nombre: string;
  tipo: EspacioTipo;
  capacidad: number;
  tarifa_hora: number;
  estado: EspacioEstado;
  ubicacion: string;
  equipamiento: string[];
  imagen?: string;
  imagenAlt?: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  plan_membresia: PlanMembresia;
  horas_credito_restantes: number;
  fecha_vencimiento: string | null; // YYYY-MM-DD
}

export interface Reserva {
  id: string;
  espacio_id: string;
  cliente_id: string;
  fecha: string; // YYYY-MM-DD
  hora_inicio: string; // HH:MM
  hora_fin: string; // HH:MM
  monto_total: number;
  uso_credito: boolean;
  metodo_pago: MetodoPago;
  estado: ReservaEstado;
  notas?: string;
}

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  description?: string;
}

export interface RevenueBySpaceType {
  tipo: EspacioTipo;
  label: string;
  montoBaseMes: number;
  reservasMes: number;
  colorClass: string;
}
