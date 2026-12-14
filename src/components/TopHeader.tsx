"use client";

import {
  BarChart3,
  Building2,
  ClipboardCheck,
  Sparkles,
  User,
} from "lucide-react";
import type { Cliente, UserRole } from "@/types/cowork";

interface TopHeaderProps {
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  activeClient: Cliente;
  todayFormatted: string;
}

const ROLE_OPTIONS: {
  id: UserRole;
  label: string;
  shortLabel: string;
  icon: typeof User;
}[] = [
  { id: "cliente", label: "Cliente", shortLabel: "Cliente", icon: User },
  {
    id: "recepcion",
    label: "Recepción / Staff",
    shortLabel: "Recepción",
    icon: ClipboardCheck,
  },
  {
    id: "admin",
    label: "Administrador",
    shortLabel: "Admin",
    icon: BarChart3,
  },
];

export function TopHeader({
  activeRole,
  onSelectRole,
  activeClient,
  todayFormatted,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800 bg-[#09090b]/90 backdrop-blur-md">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Left: Mobile brand + Active client pill / context */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-zinc-100">
              La Base OS
            </span>
          </div>

          {activeRole === "cliente" ? (
            <div className="flex items-center gap-2.5 rounded-full border border-zinc-800 bg-[#121215] px-3.5 py-1.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-xs font-semibold text-emerald-400">
                CM
              </span>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-semibold text-zinc-100">
                  {activeClient.nombre}
                </span>
                <span className="text-zinc-600">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                  <Sparkles className="h-3 w-3" />
                  {activeClient.plan_membresia}
                </span>
                <span className="text-zinc-600">·</span>
                <span className="font-mono text-zinc-200">
                  {activeClient.horas_credito_restantes}{" "}
                  {activeClient.horas_credito_restantes === 1 ? "hr" : "hrs"}{" "}
                  gratis restantes
                </span>
              </div>
            </div>
          ) : (
            <div className="hidden items-center gap-2 text-xs text-zinc-400 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-medium text-zinc-200">
                Sede Huancayo · Av. Giráldez
              </span>
              <span className="text-zinc-600">·</span>
              <span className="font-mono text-zinc-400">{todayFormatted}</span>
            </div>
          )}
        </div>

        {/* Right: 1-Click Demo Mode Role Switcher */}
        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] font-medium uppercase tracking-wider text-zinc-500 xl:inline">
            Demo Mode:
          </span>
          <div
            role="tablist"
            aria-label="Selector de rol rápido"
            className="inline-flex items-center rounded-lg border border-zinc-800 bg-[#121215] p-1"
          >
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isActive = activeRole === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectRole(option.id)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:px-3 ${
                    isActive
                      ? "bg-emerald-500 text-zinc-950 shadow-sm"
                      : "text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{option.label}</span>
                  <span className="sm:hidden">{option.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
