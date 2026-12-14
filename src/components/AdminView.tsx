"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Check,
  DollarSign,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { BASE_MONTHLY_REVENUE } from "@/lib/seed";
import { formatPEN, getDaysUntil } from "@/lib/store";
import type { Cliente, Espacio, Reserva } from "@/types/cowork";

interface AdminViewProps {
  espacios: Espacio[];
  clientes: Cliente[];
  reservas: Reserva[];
  today: string;
  onSendReminder: (cliente: Cliente) => void;
}

const KPI_CARDS = [
  {
    title: "Tasa de Ocupación de Salas",
    value: "65%",
    delta: "+20% vs. manual",
    icon: TrendingUp,
    accent: "text-emerald-400",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  },
  {
    title: "Cruces / Errores de Reserva",
    value: "0.4%",
    delta: "Meta < 1%",
    icon: ShieldCheck,
    accent: "text-emerald-400",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  },
  {
    title: "Tasa de Renovación",
    value: "80%",
    delta: "+20% con alertas",
    icon: RefreshCw,
    accent: "text-sky-400",
    badgeClass: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  },
  {
    title: "Ahorro Operativo Mensual",
    value: "S/ 400",
    delta: "40 hrs liberadas",
    icon: DollarSign,
    accent: "text-emerald-400",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  },
];

export function AdminView({
  espacios,
  clientes,
  reservas,
  today,
  onSendReminder,
}: AdminViewProps) {
  const [remindedIds, setRemindedIds] = useState<Record<string, boolean>>({});

  // Clientes cuya membresía vence en los próximos 5 días
  const expiringClientes = useMemo(() => {
    return clientes
      .map((cliente) => ({
        cliente,
        daysLeft: getDaysUntil(cliente.fecha_vencimiento, today),
      }))
      .filter(
        (item): item is { cliente: Cliente; daysLeft: number } =>
          item.cliente.plan_membresia !== "Ninguno" &&
          item.daysLeft !== null &&
          item.daysLeft >= 0 &&
          item.daysLeft <= 5
      )
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [clientes, today]);

  // Resumen de ingresos del mes desglosado por tipo de espacio (base mensual + reservas de hoy)
  const revenueBreakdown = useMemo(() => {
    const todayMap = new Map<string, { monto: number; count: number }>();

    for (const r of reservas) {
      if (r.estado === "cancelada" || r.uso_credito) continue;
      const espacio = espacios.find((e) => e.id === r.espacio_id);
      if (!espacio) continue;
      const current = todayMap.get(espacio.tipo) ?? { monto: 0, count: 0 };
      todayMap.set(espacio.tipo, {
        monto: current.monto + r.monto_total,
        count: current.count + 1,
      });
    }

    const rows = BASE_MONTHLY_REVENUE.map((item) => {
      const extra = todayMap.get(item.tipo) ?? { monto: 0, count: 0 };
      return {
        ...item,
        totalMonto: item.montoBaseMes + extra.monto,
        totalReservas: item.reservasMes + extra.count,
      };
    });

    const grandTotal = rows.reduce((acc, r) => acc + r.totalMonto, 0);
    return { rows, grandTotal };
  }, [espacios, reservas]);

  function handleReminderClick(cliente: Cliente) {
    setRemindedIds((prev) => ({ ...prev, [cliente.id]: true }));
    onSendReminder(cliente);
  }

  return (
    <div className="m-enter-section space-y-6">
      {/* Header */}
      <header className="flex flex-col justify-between gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-400">
            <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
            Sede Huancayo · Tablero Directivo
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            KPIs y renovaciones del mes
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
            Indicadores de ocupación, retención de membresías e ingresos
            consolidados en Soles (S/).
          </p>
        </div>
      </header>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className="card-surface rounded-xl p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">
                  {kpi.title}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#09090b]">
                  <Icon className={`h-4 w-4 ${kpi.accent}`} />
                </div>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-mono text-3xl font-bold tracking-tight tabular-nums text-zinc-50">
                  {kpi.value}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${kpi.badgeClass}`}
                >
                  <ArrowUpRight className="h-3 w-3" />
                  {kpi.delta}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom 2-column layout: Expiring Memberships + Monthly Revenue */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Panel de Alertas de Membresías por Vencer */}
        <section className="flex flex-col rounded-xl border border-zinc-800 bg-[#121215] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <BellRing className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">
                  Alertas de Membresías por Vencer
                </h2>
                <p className="text-xs text-zinc-500">
                  Clientes con renovación en los próximos 5 días
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-amber-300">
              <AlertTriangle className="h-3 w-3" />
              {expiringClientes.length} pendientes
            </span>
          </div>

          <div className="divide-y divide-zinc-800/80 p-2">
            {expiringClientes.map(({ cliente, daysLeft }) => {
              const isSent = Boolean(remindedIds[cliente.id]);
              return (
                <div
                  key={cliente.id}
                  className="flex flex-col justify-between gap-3 rounded-lg p-3.5 transition-colors hover:bg-zinc-900/60 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-zinc-100">
                        {cliente.nombre}
                      </p>
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-zinc-300">
                        {cliente.plan_membresia}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          daysLeft <= 2
                            ? "border border-red-500/30 bg-red-500/10 text-red-400"
                            : "border border-amber-500/30 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        Vence en {daysLeft} {daysLeft === 1 ? "día" : "días"}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-zinc-500">
                      {cliente.telefono} · {cliente.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isSent}
                    onClick={() => handleReminderClick(cliente)}
                    className={`btn-primary inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:min-h-[36px] ${
                      isSent
                        ? "cursor-default border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                    }`}
                  >
                    {isSent ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Recordatorio enviado
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-3.5 w-3.5" />
                        Enviar recordatorio
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Resumen de ingresos del mes en Soles (S/) */}
        <section className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#121215] p-5 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">
                  Resumen de Ingresos del Mes
                </h2>
                <p className="text-xs text-zinc-500">
                  Desglose por tipo de espacio (PEN)
                </p>
              </div>
              <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-400">
                +18.4% MoM
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-zinc-800 bg-[#09090b] p-4">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                Facturación Consolidada
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-zinc-50">
                {formatPEN(revenueBreakdown.grandTotal)}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {revenueBreakdown.rows.map((row) => {
                const percentage =
                  revenueBreakdown.grandTotal > 0
                    ? Math.round(
                        (row.totalMonto / revenueBreakdown.grandTotal) * 100
                      )
                    : 0;

                return (
                  <div key={row.tipo} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-300">
                        {row.label}
                      </span>
                      <span className="font-mono font-semibold text-zinc-100">
                        {formatPEN(row.totalMonto)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className={`h-full rounded-full ${row.colorClass}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
                      <span>{row.totalReservas} reservas / pases</span>
                      <span>{percentage}% del total</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
