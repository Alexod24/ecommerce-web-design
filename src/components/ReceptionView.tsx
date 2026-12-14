"use client";

import {
  CheckCircle2,
  Clock,
  CreditCard,
  DoorOpen,
  Smartphone,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { formatPEN } from "@/lib/store";
import type {
  Cliente,
  Espacio,
  MetodoPago,
  Reserva,
  ReservaEstado,
} from "@/types/cowork";

interface ReceptionViewProps {
  espacios: Espacio[];
  clientes: Cliente[];
  reservas: Reserva[];
  today: string;
  onUpdateStatus: (reservaId: string, nuevoEstado: ReservaEstado) => Promise<void>;
}

function PaymentBadge({ method }: { method: MetodoPago }) {
  if (method === "Crédito Plan Pro") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
        <Sparkles className="h-3 w-3 text-emerald-400" />
        Crédito Plan Pro
      </span>
    );
  }
  if (method === "Yape Verificado") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-medium text-purple-300">
        <Smartphone className="h-3 w-3 text-purple-400" />
        Yape Verificado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
      <CreditCard className="h-3 w-3 text-sky-400" />
      Plin Verificado
    </span>
  );
}

export function ReceptionView({
  espacios,
  clientes,
  reservas,
  today,
  onUpdateStatus,
}: ReceptionViewProps) {
  const todayReservas = reservas
    .filter((r) => r.fecha === today && r.estado !== "cancelada")
    .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));

  const countConfirmadas = todayReservas.filter(
    (r) => r.estado === "confirmada"
  ).length;
  const countEnUso = todayReservas.filter((r) => r.estado === "check_in").length;
  const countCompletadas = todayReservas.filter(
    (r) => r.estado === "completada"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
            <DoorOpen className="h-3 w-3 text-emerald-400" />
            Recepción / Staff · Control Operativo
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">
            Control de Ingresos (Check-in de Hoy)
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Valida el ingreso de clientes en 1 clic sin Excel ni WhatsApp. El
            estado de las salas se sincroniza en tiempo real.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-zinc-800 bg-[#121215] px-3.5 py-2.5 text-center">
            <p className="text-[11px] text-zinc-500">Por llegar</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-zinc-100">
              {countConfirmadas}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5 text-center">
            <p className="text-[11px] text-emerald-400">En uso</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-emerald-300">
              {countEnUso}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#121215] px-3.5 py-2.5 text-center">
            <p className="text-[11px] text-zinc-500">Finalizadas</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-zinc-400">
              {countCompletadas}
            </p>
          </div>
        </div>
      </div>

      {/* Live Room Status Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {espacios.map((espacio) => {
          const activeCheckIn = todayReservas.find(
            (r) => r.espacio_id === espacio.id && r.estado === "check_in"
          );
          const occupant = activeCheckIn
            ? clientes.find((c) => c.id === activeCheckIn.cliente_id)
            : null;

          return (
            <div
              key={espacio.id}
              className={`rounded-xl border p-3.5 ${
                activeCheckIn
                  ? "border-red-500/35 bg-red-500/5"
                  : "border-zinc-800 bg-[#121215]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-zinc-100">
                  {espacio.nombre}
                </p>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    activeCheckIn ? "bg-red-500" : "bg-emerald-500"
                  }`}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-400">
                {activeCheckIn ? (
                  <>
                    En uso por{" "}
                    <span className="font-medium text-zinc-200">
                      {occupant?.nombre ?? "Cliente"}
                    </span>{" "}
                    <span className="font-mono text-red-300">
                      ({activeCheckIn.hora_inicio}–{activeCheckIn.hora_fin})
                    </span>
                  </>
                ) : (
                  <span className="text-emerald-400/90">
                    Libre para ingreso inmediato
                  </span>
                )}
              </p>
            </div>
          );
        })}
      </div>

      {/* Reservations Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#121215]">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Agenda de Reservas de Hoy
            </h2>
          </div>
          <span className="font-mono text-xs text-zinc-400">
            {todayReservas.length} registros ordenados por hora
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800/80 bg-[#0c0c0f] text-[11px] uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-3 font-medium">Horario</th>
                <th className="px-5 py-3 font-medium">Espacio</th>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Método de Pago</th>
                <th className="px-5 py-3 font-medium">Monto</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {todayReservas.map((reserva) => {
                const espacio = espacios.find(
                  (e) => e.id === reserva.espacio_id
                );
                const cliente = clientes.find(
                  (c) => c.id === reserva.cliente_id
                );

                return (
                  <tr
                    key={reserva.id}
                    className="transition-colors hover:bg-zinc-900/50"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-zinc-100">
                      {reserva.hora_inicio} – {reserva.hora_fin}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-zinc-100">
                        {espacio?.nombre ?? "Espacio"}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {espacio?.ubicacion ?? "Sede Huancayo"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-zinc-200">
                        {cliente?.nombre ?? "Cliente"}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {cliente?.plan_membresia ?? "Visitante"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <PaymentBadge method={reserva.metodo_pago} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono font-medium text-zinc-200">
                      {reserva.uso_credito
                        ? "S/ 0.00"
                        : formatPEN(reserva.monto_total)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      {reserva.estado === "check_in" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          En uso (Check-in)
                        </span>
                      ) : reserva.estado === "completada" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
                          Completada
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                          Confirmada
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      {reserva.estado === "confirmada" ? (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(reserva.id, "check_in")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98]"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          Validar Check-in
                        </button>
                      ) : reserva.estado === "check_in" ? (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStatus(reserva.id, "completada")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:bg-zinc-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          Cerrar sesión
                        </button>
                      ) : (
                        <span className="text-[11px] text-zinc-500">
                          Sin acciones
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
