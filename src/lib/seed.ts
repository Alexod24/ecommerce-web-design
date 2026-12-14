import type {
  Cliente,
  Espacio,
  Reserva,
  RevenueBySpaceType,
} from "@/types/cowork";

export const ACTIVE_CLIENT_ID = "22222222-2222-2222-2222-222222222201";

/**
 * Devuelve una fecha local en formato YYYY-MM-DD desplazada en `offsetDays`.
 */
export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const SEED_ESPACIOS: Espacio[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    nombre: "Sala Galena (Directorio)",
    tipo: "sala_reunion",
    capacidad: 8,
    tarifa_hora: 45,
    estado: "disponible",
    ubicacion: "Piso 8 · Vista Av. Giráldez",
    equipamiento: [
      'Smart TV 65" 4K',
      "Pizarra acrílica",
      "Wi-Fi 500 Mbps",
      "Café cortesía",
    ],
    imagen: "/assets/img/photo-f111283129-960.jpg",
    imagenAlt: "Sala de directorio con mesas de madera y sillas ergonómicas",
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    nombre: "Sala Mantaro (Reuniones)",
    tipo: "sala_reunion",
    capacidad: 4,
    tarifa_hora: 30,
    estado: "disponible",
    ubicacion: "Piso 8 · Ala Norte",
    equipamiento: [
      'Monitor 43" HDMI',
      "Videoconferencia HD",
      "Wi-Fi 500 Mbps",
    ],
    imagen: "/assets/img/photo-f200381495-960.jpg",
    imagenAlt: "Cabinas acústicas privadas para reuniones de hasta 4 personas",
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    nombre: "Zona Cowork Compartida",
    tipo: "escritorio",
    capacidad: 15,
    tarifa_hora: 12,
    estado: "disponible",
    ubicacion: "Piso 7 · Open Space",
    equipamiento: [
      "Sillas ergonómicas",
      "Tomas USB-C",
      "Cabinas de llamada",
      "Café ilimitado",
    ],
    imagen: "/assets/img/photo-f86419362-960.jpg",
    imagenAlt: "Área de coworking compartida con mesas largas y luz natural",
  },
  {
    id: "11111111-1111-1111-1111-111111111104",
    nombre: "Auditorio Piso 10",
    tipo: "auditorio",
    capacidad: 40,
    tarifa_hora: 120,
    estado: "disponible",
    ubicacion: "Piso 10 · Terraza Panorámica",
    equipamiento: [
      "Proyector Láser HD",
      "Audio Bose + 2 Mic",
      "Aire Acondicionado",
      "Streaming Ready",
    ],
    imagen: "/assets/img/photo-f80957701-960.jpg",
    imagenAlt: "Auditorio con butacas y sistema de proyección para eventos",
  },
];

/**
 * Suma `offsetDays` a una fecha en formato YYYY-MM-DD sin depender de la zona horaria.
 */
export function addDaysToDateString(baseDateStr: string, offsetDays: number): string {
  const [year, month, day] = baseDateStr.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day + offsetDays));
  const y = utcDate.getUTCFullYear();
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, "0");
  const d = String(utcDate.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function buildSeedClientes(baseDateStr: string): Cliente[] {
  return [
    {
      id: ACTIVE_CLIENT_ID,
      nombre: "Carlos Mendoza",
      email: "carlos.mendoza@andesdev.pe",
      telefono: "+51 964 218 401",
      plan_membresia: "Plan Pro",
      horas_credito_restantes: 4,
      fecha_vencimiento: addDaysToDateString(baseDateStr, 18),
    },
    {
      id: "22222222-2222-2222-2222-222222222202",
      nombre: "Lucía Quispe",
      email: "lucia.quispe@wankaconsulting.pe",
      telefono: "+51 964 510 882",
      plan_membresia: "Plan Pro",
      horas_credito_restantes: 2,
      fecha_vencimiento: addDaysToDateString(baseDateStr, 2),
    },
    {
      id: "22222222-2222-2222-2222-222222222203",
      nombre: "Diego Rojas",
      email: "diego.rojas@estudiojuridicohy.pe",
      telefono: "+51 954 331 904",
      plan_membresia: "Plan Flex",
      horas_credito_restantes: 1,
      fecha_vencimiento: addDaysToDateString(baseDateStr, 3),
    },
    {
      id: "22222222-2222-2222-2222-222222222204",
      nombre: "Valeria Palacios",
      email: "valeria.palacios@mantarostudio.pe",
      telefono: "+51 964 772 119",
      plan_membresia: "Plan Pro",
      horas_credito_restantes: 6,
      fecha_vencimiento: addDaysToDateString(baseDateStr, 5),
    },
    {
      id: "22222222-2222-2222-2222-222222222205",
      nombre: "Renato Huamán",
      email: "renato.huaman@agrojunin.pe",
      telefono: "+51 942 885 310",
      plan_membresia: "Ninguno",
      horas_credito_restantes: 0,
      fecha_vencimiento: null,
    },
  ];
}

export function buildSeedReservas(today: string): Reserva[] {
  return [
    {
      id: "33333333-3333-3333-3333-333333333301",
      espacio_id: "11111111-1111-1111-1111-111111111103", // Zona Cowork Compartida
      cliente_id: "22222222-2222-2222-2222-222222222203", // Diego Rojas
      fecha: today,
      hora_inicio: "09:00",
      hora_fin: "12:00",
      monto_total: 36,
      uso_credito: false,
      metodo_pago: "Yape Verificado",
      estado: "check_in",
      notas: "Jornada de trabajo individual",
    },
    {
      id: "33333333-3333-3333-3333-333333333302",
      espacio_id: "11111111-1111-1111-1111-111111111102", // Sala Mantaro
      cliente_id: "22222222-2222-2222-2222-222222222202", // Lucía Quispe
      fecha: today,
      hora_inicio: "10:30",
      hora_fin: "12:30",
      monto_total: 0,
      uso_credito: true,
      metodo_pago: "Crédito Plan Pro",
      estado: "confirmada",
      notas: "Reunión con clientes de Lima",
    },
    {
      id: "33333333-3333-3333-3333-333333333303",
      espacio_id: "11111111-1111-1111-1111-111111111101", // Sala Galena (Directorio) — DEMO ANTI-CRUCES 14:00 a 16:00
      cliente_id: "22222222-2222-2222-2222-222222222204", // Valeria Palacios
      fecha: today,
      hora_inicio: "14:00",
      hora_fin: "16:00",
      monto_total: 90,
      uso_credito: false,
      metodo_pago: "Plin Verificado",
      estado: "confirmada",
      notas: "Directorio trimestral Mantaro Studio",
    },
    {
      id: "33333333-3333-3333-3333-333333333304",
      espacio_id: "11111111-1111-1111-1111-111111111104", // Auditorio Piso 10
      cliente_id: "22222222-2222-2222-2222-222222222205", // Renato Huamán
      fecha: today,
      hora_inicio: "17:00",
      hora_fin: "19:00",
      monto_total: 240,
      uso_credito: false,
      metodo_pago: "Yape Verificado",
      estado: "confirmada",
      notas: "Presentación AgroJunín Export",
    },
  ];
}

export const BASE_MONTHLY_REVENUE: RevenueBySpaceType[] = [
  {
    tipo: "sala_reunion",
    label: "Salas de Reunión y Directorio",
    montoBaseMes: 4860,
    reservasMes: 62,
    colorClass: "bg-emerald-500",
  },
  {
    tipo: "auditorio",
    label: "Auditorio Piso 10",
    montoBaseMes: 3600,
    reservasMes: 14,
    colorClass: "bg-sky-500",
  },
  {
    tipo: "escritorio",
    label: "Zona Cowork Compartida",
    montoBaseMes: 2740,
    reservasMes: 118,
    colorClass: "bg-violet-500",
  },
  {
    tipo: "oficina",
    label: "Membresías y Oficinas Flex",
    montoBaseMes: 3150,
    reservasMes: 18,
    colorClass: "bg-amber-500",
  },
];
