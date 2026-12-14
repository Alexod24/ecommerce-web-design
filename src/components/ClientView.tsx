"use client";

import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { SEED_ESPACIOS } from "@/lib/seed";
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
    <div className="m-enter-section space-y-8">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Sede Huancayo · Av. Giráldez
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Espacios disponibles hoy
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
            Elige sala o escritorio. El sistema bloquea cruces de horario y
            aplica tus horas de membresía al confirmar.
          </p>
        </div>

        <div className="card-surface flex items-center justify-between gap-4 rounded-xl px-4 py-3 sm:justify-start">
          <div>
            <p className="text-xs font-medium text-zinc-400">
              Saldo {activeClient.plan_membresia}
            </p>
            <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-zinc-50">
              {activeClient.horas_credito_restantes}{" "}
              {activeClient.horas_credito_restantes === 1 ? "hora" : "horas"}
              <span className="ml-2 text-xs font-medium text-emerald-400">
                · S/ 0.00
              </span>
            </p>
          </div>
        </div>
      </header>

      {/* Spaces Grid (4 espacios) */}
      <section aria-label="Catálogo de espacios">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {espacios.map((espacio) => {
            const fallback = SEED_ESPACIOS.find((s) => s.id === espacio.id);
            const imageSrc = espacio.imagen ?? fallback?.imagen;
            const imageAlt =
              espacio.imagenAlt ??
              fallback?.imagenAlt ??
              `${espacio.nombre} en La Base Cowork`;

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
                className="card-surface card-interactive flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                <div>
                  {/* Photograph frame (no caption under image) */}
                  {imageSrc && (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
                      <img
                        src={imageSrc}
                        alt={imageAlt}
                        loading="lazy"
                        decoding="async"
                        data-source="stand-in"
                        data-subject="space"
                        className="m-zoom-img h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#131316]/80 to-transparent" />
                      <span
                        className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium backdrop-blur-md ${
                          hasActiveCheckIn
                            ? "border-red-500/40 bg-zinc-950/80 text-red-300"
                            : "border-white/15 bg-zinc-950/75 text-zinc-100"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            hasActiveCheckIn ? "bg-red-500" : "bg-emerald-400"
                          }`}
                        />
                        {hasActiveCheckIn ? "En uso ahora" : "Disponible"}
                      </span>
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-zinc-400">
                          {TIPO_LABEL[espacio.tipo]}
                        </p>
                        <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-zinc-50">
                          {espacio.nombre}
                        </h2>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="font-mono text-lg font-semibold tabular-nums text-zinc-50">
                          S/ {espacio.tarifa_hora}
                        </span>
                        <span className="text-xs text-zinc-400">/h</span>
                      </div>
                    </div>

                    {/* Specs row */}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-zinc-400" />
                        Hasta{" "}
                        <strong className="font-mono font-semibold tabular-nums text-zinc-100">
                          {espacio.capacidad}
                        </strong>{" "}
                        personas
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-zinc-400">
                        <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                        {espacio.ubicacion}
                      </span>
                    </div>

                    {/* Equipment line (plain scannable list, no nested boxes) */}
                    <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                      {espacio.equipamiento.join(" · ")}
                    </p>

                    {/* Today's Occupied Slots */}
                    <div className="mt-4 border-t border-white/[0.07] pt-3.5">
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Clock className="h-3.5 w-3.5 text-zinc-400" />
                          Agenda de hoy
                        </span>
                        <span className="font-mono tabular-nums">
                          {spaceReservasToday.length === 0
                            ? "Libre todo el día"
                            : `${spaceReservasToday.length} ${
                                spaceReservasToday.length === 1
                                  ? "bloque ocupado"
                                  : "bloques ocupados"
                              }`}
                        </span>
                      </div>

                      {spaceReservasToday.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {spaceReservasToday.map((r) => (
                            <span
                              key={r.id}
                              className="inline-flex items-center gap-1.5 rounded-md border border-red-500/25 bg-red-500/10 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-red-200"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                              {r.hora_inicio}–{r.hora_fin}
                              <span className="font-sans text-[11px] text-red-300/90">
                                {r.estado === "check_in" ? "En uso" : "Ocupada"}
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] bg-white/[0.015] px-5 py-3.5 sm:px-6">
                  <span className="text-xs text-zinc-400">
                    {activeClient.horas_credito_restantes > 0
                      ? "Aplica crédito Plan Pro"
                      : "Pago directo Yape / Plin"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectSpaceToBook(espacio)}
                    className="btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 sm:min-h-[38px]"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Reservar espacio
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Active Client's Today Bookings */}
      <section className="card-surface rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">
              Mis reservas de hoy · {activeClient.nombre}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Se sincronizan automáticamente con Recepción para validar tu
              check-in.
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs tabular-nums text-zinc-300">
            {clientReservas.length} activa{clientReservas.length === 1 ? "" : "s"}
          </span>
        </div>

        {clientReservas.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-zinc-400">
            Aún no tienes reservas para hoy. Selecciona un espacio arriba para
            reservar en segundos.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/[0.07] rounded-xl border border-white/[0.07]">
            {clientReservas.map((reserva) => {
              const espacio = espacios.find((e) => e.id === reserva.espacio_id);
              return (
                <div
                  key={reserva.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-zinc-100">
                      {reserva.hora_inicio}–{reserva.hora_fin}
                    </span>
                    <div>
                      <p className="font-medium text-zinc-100">
                        {espacio?.nombre ?? "Espacio"}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {reserva.metodo_pago}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold tabular-nums text-zinc-100">
                      {reserva.uso_credito
                        ? "S/ 0.00 (Crédito)"
                        : formatPEN(reserva.monto_total)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        reserva.estado === "check_in"
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border border-white/10 bg-white/[0.04] text-zinc-300"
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

      {/* One-line stand-in photo credits */}
      <footer className="border-t border-white/[0.06] pt-4 text-xs text-zinc-400">
        <details className="group">
          <summary className="cursor-pointer select-none text-zinc-400 transition-colors hover:text-zinc-200">
            Créditos de fotografías de referencia (Wikimedia Commons)
          </summary>
          <p className="mt-2 leading-relaxed text-zinc-400">
            Sala Galena: Hipersyl (CC BY-SA 4.0) · Sala Mantaro: JustWritingHere
            (CC0) · Zona Cowork: Thecommondesk (CC BY-SA 4.0) · Auditorio:
            Shyjucherian98 (CC BY-SA 4.0).
          </p>
        </details>
      </footer>
    </div>
  );
}
