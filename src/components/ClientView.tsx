"use client";

import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { formatPEN } from "@/lib/store";
import type { Cliente, Espacio, Reserva } from "@/types/cowork";

interface ClientViewProps {
  espacios: Espacio[];
  reservas: Reserva[];
  activeClient: Cliente;
  today: string;
  onSelectSpaceToBook: (espacio: Espacio) => void;
}

const TIPO_LABEL: Record<Espacio["tipo"], string> = {
  sala_reunion: "Sala de Reunión",
  escritorio: "Cowork Abierto",
  oficina: "Oficina Privada",
  auditorio: "Auditorio",
};

export function ClientView({
  espacios,
  reservas,
  activeClient,
  today,
  onSelectSpaceToBook,
}: ClientViewProps) {
  const todayReservas = reservas.filter(
    (r) => r.fecha === today && r.estado !== "cancelada"
  );

  const clientReservas = todayReservas
    .filter((r) => r.cliente_id === activeClient.id)
    .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Disponibilidad en Tiempo Real
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">
            Catálogo de Espacios · La Base Cowork
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Reserva salas, escritorios o auditorio con validación automática
            anti-cruces y aplicación de créditos de membresía.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-[#121215] px-4 py-2.5">
          <Sparkles className="h-4 w-4 text-emerald-400" />
          <div className="text-xs">
            <div className="text-zinc-400">Créditos disponibles ({activeClient.plan_membresia})</div>
            <div className="font-mono text-sm font-semibold text-zinc-100">
              {activeClient.horas_credito_restantes}{" "}
              {activeClient.horas_credito_restantes === 1 ? "hora" : "horas"}{" "}
              <span className="text-emerald-400">· S/ 0.00</span>
            </div>
          </div>
        </div>
      </div>

      {/* Spaces Grid (4 espacios) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {espacios.map((espacio) => {
          const spaceReservasToday = todayReservas
            .filter(
              (r) => r.espacio_id === espacio.id && r.estado !== "completada"
            )
            .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));

          const hasActiveCheckIn = spaceReservasToday.some(
            (r) => r.estado === "check_in"
          );

          return (
            <article
              key={espacio.id}
              className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#121215] p-5 transition-all hover:border-zinc-700"
            >
              <div>
                {/* Top row: Type + Live Status */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                      {TIPO_LABEL[espacio.tipo]}
                    </span>
                    <h2 className="mt-0.5 text-lg font-semibold text-zinc-50">
                      {espacio.nombre}
                    </h2>
                  </div>

                  {hasActiveCheckIn ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                      En uso ahora
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Disponible
                    </span>
                  )}
                </div>

                {/* Meta: Capacity, Location, Rate */}
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-zinc-800/80 py-3 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 text-zinc-300">
                    <Users className="h-3.5 w-3.5 text-zinc-500" />
                    Cap. <strong className="font-mono text-zinc-100">{espacio.capacidad}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                    {espacio.ubicacion}
                  </span>
                  <span className="ml-auto font-mono text-sm font-semibold text-zinc-50">
                    S/ {espacio.tarifa_hora}
                    <span className="text-xs font-normal text-zinc-400">
                      /hora
                    </span>
                  </span>
                </div>

                {/* Equipment tags */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {espacio.equipamiento.map((eq) => (
                    <span
                      key={eq}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/70 px-2 py-0.5 text-[11px] text-zinc-400"
                    >
                      <Wifi className="h-2.5 w-2.5 text-zinc-600" />
                      {eq}
                    </span>
                  ))}
                </div>

                {/* Today's Occupied Slots */}
                <div className="mt-4 rounded-lg border border-zinc-800/80 bg-[#0c0c0f] p-3">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="inline-flex items-center gap-1.5 font-medium uppercase tracking-wider">
                      <Clock className="h-3 w-3" />
                      Agenda de hoy
                    </span>
                    <span className="font-mono">
                      {spaceReservasToday.length}{" "}
                      {spaceReservasToday.length === 1 ? "bloque" : "bloques"}
                    </span>
                  </div>

                  {spaceReservasToday.length === 0 ? (
                    <p className="mt-2 text-xs text-emerald-400/90">
                      Sin reservas previas hoy · Todos los horarios libres
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {spaceReservasToday.map((r) => (
                        <span
                          key={r.id}
                          className="inline-flex items-center gap-1.5 rounded-md border border-red-500/25 bg-red-500/10 px-2 py-1 font-mono text-[11px] font-medium text-red-300"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                          {r.hora_inicio} – {r.hora_fin}
                          <span className="font-sans text-[10px] text-red-400/80">
                            {r.estado === "check_in" ? "En uso" : "Ocupada"}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action CTA */}
              <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                <span className="text-xs text-zinc-500">
                  {activeClient.horas_credito_restantes > 0
                    ? "Elegible para crédito Plan Pro"
                    : "Pago instantáneo Yape / Plin"}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectSpaceToBook(espacio)}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Reservar espacio
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Active Client's Today Bookings */}
      <section className="rounded-xl border border-zinc-800 bg-[#121215] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Mis Reservas de Hoy ({activeClient.nombre})
            </h3>
            <p className="text-xs text-zinc-500">
              Las reservas confirmadas aparecen automáticamente en Recepción para
              tu check-in.
            </p>
          </div>
          <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 font-mono text-xs text-zinc-300">
            {clientReservas.length} activa{clientReservas.length === 1 ? "" : "s"}
          </span>
        </div>

        {clientReservas.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-zinc-800 bg-[#0c0c0f] px-4 py-6 text-center text-xs text-zinc-500">
            Aún no tienes reservas registradas para hoy. Selecciona cualquier
            espacio arriba para reservar en segundos.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-zinc-800/80 rounded-lg border border-zinc-800 bg-[#0c0c0f]">
            {clientReservas.map((reserva) => {
              const espacio = espacios.find((e) => e.id === reserva.espacio_id);
              return (
                <div
                  key={reserva.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-emerald-500/10 px-2 py-1 font-mono font-medium text-emerald-400">
                      {reserva.hora_inicio} – {reserva.hora_fin}
                    </span>
                    <div>
                      <p className="font-medium text-zinc-100">
                        {espacio?.nombre ?? "Espacio"}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {reserva.metodo_pago}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-zinc-200">
                      {reserva.uso_credito
                        ? "S/ 0.00 (Crédito)"
                        : formatPEN(reserva.monto_total)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        reserva.estado === "check_in"
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                          : "border border-zinc-700 bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {reserva.estado === "check_in"
                        ? "En uso (Check-in)"
                        : "Confirmada"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
