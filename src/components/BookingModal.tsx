"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  X,
} from "lucide-react";
import {
  calculateDurationHours,
  findScheduleConflict,
  formatPEN,
} from "@/lib/store";
import type { Cliente, Espacio, MetodoPago, Reserva } from "@/types/cowork";

interface BookingModalProps {
  espacio: Espacio;
  activeClient: Cliente;
  reservas: Reserva[];
  today: string;
  onClose: () => void;
  onConfirm: (payload: {
    espacio_id: string;
    fecha: string;
    hora_inicio: string;
    hora_fin: string;
    monto_total: number;
    uso_credito: boolean;
    metodo_pago: MetodoPago;
    horasConsumidas: number;
  }) => Promise<void>;
}

const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "21:00",
];

const QUICK_PRESETS = [
  { label: "14:00 – 16:00", start: "14:00", end: "16:00" },
  { label: "16:00 – 18:00", start: "16:00", end: "18:00" },
  { label: "18:00 – 19:00", start: "18:00", end: "19:00" },
];

export function BookingModal({
  espacio,
  activeClient,
  reservas,
  today,
  onClose,
  onConfirm,
}: BookingModalProps) {
  const [fecha, setFecha] = useState(today);
  const [horaInicio, setHoraInicio] = useState("14:00");
  const [horaFin, setHoraFin] = useState("16:00");
  const [useCredit, setUseCredit] = useState(
    activeClient.horas_credito_restantes >= 2
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "Yape Verificado" | "Plin Verificado"
  >("Yape Verificado");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const durationHours = useMemo(
    () => calculateDurationHours(horaInicio, horaFin),
    [horaInicio, horaFin]
  );

  const isRangeInvalid = durationHours <= 0;

  // Regla de negocio 1: Validación Anti-cruces en tiempo real
  const conflictingReserva = useMemo(
    () =>
      isRangeInvalid
        ? null
        : findScheduleConflict(reservas, espacio.id, fecha, horaInicio, horaFin),
    [reservas, espacio.id, fecha, horaInicio, horaFin, isRangeInvalid]
  );

  // Regla de negocio 2: Créditos de membresía
  const requiredCreditHours = Math.ceil(durationHours);
  const canUseCredit =
    !isRangeInvalid &&
    activeClient.plan_membresia !== "Ninguno" &&
    activeClient.horas_credito_restantes >= requiredCreditHours;

  const effectiveUseCredit = canUseCredit && useCredit;
  const subtotal = durationHours * espacio.tarifa_hora;
  const finalAmount = effectiveUseCredit ? 0 : subtotal;

  const canSubmit =
    !submitting && !isRangeInvalid && conflictingReserva === null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    try {
      await onConfirm({
        espacio_id: espacio.id,
        fecha,
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        monto_total: finalAmount,
        uso_credito: effectiveUseCredit,
        metodo_pago: effectiveUseCredit ? "Crédito Plan Pro" : paymentMethod,
        horasConsumidas: requiredCreditHours,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-800 bg-[#121215] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-800 px-6 py-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-400">
              Nueva Reserva Instantánea
            </p>
            <h2
              id="booking-modal-title"
              className="mt-0.5 text-lg font-semibold text-zinc-50"
            >
              {espacio.nombre}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-zinc-400">
              Cap. {espacio.capacidad} personas · S/ {espacio.tarifa_hora}/hora
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Cerrar modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          {/* Date + Time Pickers */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="booking-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300"
              >
                <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                Fecha
              </label>
              <input
                id="booking-date"
                type="date"
                value={fecha}
                min={today}
                onChange={(e) => setFecha(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="booking-start"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300"
              >
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                Hora inicio
              </label>
              <select
                id="booking-start"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100"
              >
                {TIME_SLOTS.slice(0, -1).map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="booking-end"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300"
              >
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                Hora fin
              </label>
              <select
                id="booking-end"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100"
              >
                {TIME_SLOTS.slice(1).map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Time Presets for fast demo */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-zinc-500">Bloques rápidos:</span>
            {QUICK_PRESETS.map((preset) => {
              const selected =
                horaInicio === preset.start && horaFin === preset.end;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setHoraInicio(preset.start);
                    setHoraFin(preset.end);
                  }}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    selected
                      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                      : "border-zinc-800 bg-[#09090b] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Real-time Anti-Conflict Validation Banner */}
          {isRangeInvalid ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div>
                <p className="font-semibold text-red-200">
                  Rango horario inválido
                </p>
                <p className="mt-0.5 text-red-300/90">
                  La hora de fin debe ser posterior a la hora de inicio.
                </p>
              </div>
            </div>
          ) : conflictingReserva ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/50 bg-red-500/10 p-3.5 text-xs text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div>
                <p className="font-semibold text-red-300">
                  Conflicto de horario: Sala ocupada de{" "}
                  <span className="font-mono">
                    {conflictingReserva.hora_inicio}
                  </span>{" "}
                  a{" "}
                  <span className="font-mono">
                    {conflictingReserva.hora_fin}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-red-300/80">
                  Regla anti-cruces activa: elige otro bloque horario libre para
                  habilitar la reserva.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Horario disponible sin cruces
              </span>
              <span className="font-mono font-semibold text-emerald-200">
                {durationHours} {durationHours === 1 ? "hr" : "hrs"}
              </span>
            </div>
          )}

          {/* Regla de negocio 2: Créditos de Membresía */}
          {activeClient.plan_membresia !== "Ninguno" && (
            <div
              className={`rounded-xl border p-4 transition-colors ${
                effectiveUseCredit
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-zinc-800 bg-[#09090b]"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-xs font-semibold text-zinc-100">
                      Usar crédito de membresía (S/ 0.00)
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {canUseCredit ? (
                        <>
                          Tienes{" "}
                          <span className="font-mono text-zinc-200">
                            {activeClient.horas_credito_restantes} hrs
                          </span>{" "}
                          en {activeClient.plan_membresia}. Quedarán{" "}
                          <span className="font-mono text-emerald-400">
                            {activeClient.horas_credito_restantes -
                              requiredCreditHours}{" "}
                            hrs
                          </span>{" "}
                          tras confirmar.
                        </>
                      ) : (
                        <>
                          Necesitas{" "}
                          <span className="font-mono">
                            {requiredCreditHours} hrs
                          </span>{" "}
                          de crédito y tienes{" "}
                          <span className="font-mono">
                            {activeClient.horas_credito_restantes} hrs
                          </span>{" "}
                          disponibles.
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-label="Usar crédito de membresía"
                  aria-checked={effectiveUseCredit}
                  disabled={!canUseCredit}
                  onClick={() => setUseCredit((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    effectiveUseCredit
                      ? "bg-emerald-500"
                      : "bg-zinc-700"
                  } ${!canUseCredit ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      effectiveUseCredit ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Payment method when not using credit */}
          {!effectiveUseCredit && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">
                Método de pago digital (Huancayo)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(["Yape Verificado", "Plin Verificado"] as const).map(
                  (method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                        paymentMethod === method
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                          : "border-zinc-800 bg-[#09090b] text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      {method}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {/* Summary & Submit */}
          <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
            <div>
              <p className="text-[11px] text-zinc-500">Total a pagar</p>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xl font-bold text-zinc-50">
                  {formatPEN(finalAmount)}
                </span>
                {effectiveUseCredit && subtotal > 0 && (
                  <span className="font-mono text-xs text-zinc-500 line-through">
                    {formatPEN(subtotal)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary min-h-[44px] rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.06] sm:min-h-[38px]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="btn-primary min-h-[44px] rounded-lg bg-emerald-500 px-5 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-400 sm:min-h-[38px]"
              >
                {submitting ? "Confirmando..." : "Confirmar Reserva"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
