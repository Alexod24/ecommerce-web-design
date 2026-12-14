"use client";

import {
  BarChart3,
  Building2,
  CalendarCheck2,
  ClipboardCheck,
  Database,
  MapPin,
  RotateCcw,
} from "lucide-react";
import type { UserRole } from "@/types/cowork";

interface SidebarProps {
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  dataSource: "supabase" | "local";
  todayReservasCount: number;
  expiringMembersCount: number;
  onResetDemo: () => void;
}

export function Sidebar({
  activeRole,
  onSelectRole,
  dataSource,
  todayReservasCount,
  expiringMembersCount,
  onResetDemo,
}: SidebarProps) {
  const navItems: {
    id: UserRole;
    label: string;
    sublabel: string;
    icon: typeof CalendarCheck2;
    badge?: string;
  }[] = [
    {
      id: "cliente",
      label: "Reservar Espacios",
      sublabel: "Vista Cliente",
      icon: CalendarCheck2,
    },
    {
      id: "recepcion",
      label: "Control Check-in",
      sublabel: "Recepción / Staff",
      icon: ClipboardCheck,
      badge: String(todayReservasCount),
    },
    {
      id: "admin",
      label: "Tablero Ejecutivo",
      sublabel: "KPIs y Membresías",
      icon: BarChart3,
      badge: expiringMembersCount > 0 ? `${expiringMembersCount} alertas` : undefined,
    },
  ];

  return (
    <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-zinc-800 bg-[#0c0c0f] lg:flex">
      <div>
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 border-b border-zinc-800 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold tracking-tight text-zinc-50">
                La Base
              </span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-400">
                OS
              </span>
            </div>
            <p className="flex items-center gap-1 text-[11px] text-zinc-400">
              <MapPin className="h-3 w-3 text-zinc-500" />
              Huancayo, Perú · S/
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-3 py-5">
          <p className="mb-2.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Módulos Operativos
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRole(item.id)}
                  className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-all ${
                    isActive
                      ? "border border-zinc-700/80 bg-[#121215] text-zinc-50 shadow-sm"
                      : "border border-transparent text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 transition-colors ${
                        isActive
                          ? "text-emerald-400"
                          : "text-zinc-500 group-hover:text-zinc-300"
                      }`}
                    />
                    <div>
                      <div className="text-sm font-medium leading-tight">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {item.sublabel}
                      </div>
                    </div>
                  </div>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                        item.id === "admin"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer status */}
      <div className="space-y-3 border-t border-zinc-800 p-4">
        <div className="rounded-lg border border-zinc-800 bg-[#121215] p-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
              <Database className="h-3.5 w-3.5 text-emerald-400" />
              Motor de Datos
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {dataSource === "supabase" ? "Supabase" : "Local Seed"}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
            {dataSource === "supabase"
              ? "Conectado a PostgreSQL con políticas RLS activas."
              : "Fallback instantáneo en memoria/localStorage listo para demo."}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reiniciar Datos Demo
        </button>
      </div>
    </aside>
  );
}
