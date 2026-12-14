"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminView } from "@/components/AdminView";
import { BookingModal } from "@/components/BookingModal";
import { ClientView } from "@/components/ClientView";
import { ReceptionView } from "@/components/ReceptionView";
import { Sidebar } from "@/components/Sidebar";
import { ToastContainer } from "@/components/ToastContainer";
import { TopHeader } from "@/components/TopHeader";
import {
  ACTIVE_CLIENT_ID,
  buildSeedClientes,
  buildSeedReservas,
  getLocalDateString,
  SEED_ESPACIOS,
} from "@/lib/seed";
import {
  formatPEN,
  getDaysUntil,
  loadCoworkState,
  persistCreateReserva,
  persistUpdateReservaEstado,
  resetLocalDemoState,
  type CoworkState,
} from "@/lib/store";
import type {
  Cliente,
  Espacio,
  MetodoPago,
  ReservaEstado,
  ToastItem,
  UserRole,
} from "@/types/cowork";

const INITIAL_STATIC_DATE = "2026-12-14";

export function CoworkOSApp() {
  const [mounted, setMounted] = useState(false);
  const [today, setToday] = useState(INITIAL_STATIC_DATE);
  const [activeRole, setActiveRole] = useState<UserRole>("cliente");
  const [selectedSpace, setSelectedSpace] = useState<Espacio | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [state, setState] = useState<CoworkState>(() => ({
    espacios: SEED_ESPACIOS,
    clientes: buildSeedClientes(INITIAL_STATIC_DATE),
    reservas: buildSeedReservas(INITIAL_STATIC_DATE),
    source: "local",
  }));

  const pushToast = useCallback(
    (type: ToastItem["type"], title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const localToday = getLocalDateString(0);
    setToday(localToday);
    setMounted(true);

    loadCoworkState().then((loaded) => {
      if (!cancelled) {
        setState(loaded);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeClient = useMemo<Cliente>(() => {
    return (
      state.clientes.find((c) => c.id === ACTIVE_CLIENT_ID) ??
      state.clientes[0]
    );
  }, [state.clientes]);

  const todayReservasCount = useMemo(
    () =>
      state.reservas.filter(
        (r) => r.fecha === today && r.estado !== "cancelada"
      ).length,
    [state.reservas, today]
  );

  const expiringMembersCount = useMemo(
    () =>
      state.clientes.filter((c) => {
        if (c.plan_membresia === "Ninguno") return false;
        const days = getDaysUntil(c.fecha_vencimiento, today);
        return days !== null && days >= 0 && days <= 5;
      }).length,
    [state.clientes, today]
  );

  const todayFormatted = useMemo(() => {
    const [y, m, d] = today.split("-");
    return `${d}/${m}/${y}`;
  }, [today]);

  const handleConfirmBooking = useCallback(
    async (payload: {
      espacio_id: string;
      fecha: string;
      hora_inicio: string;
      hora_fin: string;
      monto_total: number;
      uso_credito: boolean;
      metodo_pago: MetodoPago;
      horasConsumidas: number;
    }) => {
      const espacio = state.espacios.find((e) => e.id === payload.espacio_id);

      const { nextState } = await persistCreateReserva(state, {
        ...payload,
        cliente_id: activeClient.id,
      });

      setState(nextState);
      setSelectedSpace(null);

      pushToast(
        "success",
        "Reserva confirmada exitosamente",
        `${espacio?.nombre ?? "Espacio"} · ${payload.hora_inicio}–${payload.hora_fin} · ${
          payload.uso_credito
            ? `Crédito Plan Pro (-${payload.horasConsumidas} hrs)`
            : `${formatPEN(payload.monto_total)} (${payload.metodo_pago})`
        }`
      );
    },
    [state, activeClient.id, pushToast]
  );

  const handleUpdateReservaStatus = useCallback(
    async (reservaId: string, nuevoEstado: ReservaEstado) => {
      const reserva = state.reservas.find((r) => r.id === reservaId);
      const espacio = state.espacios.find((e) => e.id === reserva?.espacio_id);
      const cliente = state.clientes.find((c) => c.id === reserva?.cliente_id);

      const nextState = await persistUpdateReservaEstado(
        state,
        reservaId,
        nuevoEstado
      );
      setState(nextState);

      if (nuevoEstado === "check_in") {
        pushToast(
          "success",
          "Check-in validado",
          `${cliente?.nombre ?? "Cliente"} ingresó a ${espacio?.nombre ?? "la sala"}.`
        );
      } else if (nuevoEstado === "completada") {
        pushToast(
          "info",
          "Sesión finalizada",
          `${espacio?.nombre ?? "La sala"} quedó libre para nuevas reservas.`
        );
      }
    },
    [state, pushToast]
  );

  const handleSendReminder = useCallback(
    (cliente: Cliente) => {
      pushToast(
        "success",
        "Recordatorio enviado por WhatsApp",
        `Se notificó a ${cliente.nombre} (${cliente.telefono}) sobre la renovación de su ${cliente.plan_membresia}.`
      );
    },
    [pushToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetLocalDemoState();
    setState(fresh);
    setSelectedSpace(null);
    pushToast(
      "info",
      "Datos demo reiniciados",
      "Se restauraron las 4 reservas iniciales y los 4 créditos de Carlos Mendoza."
    );
  }, [pushToast]);

  return (
    <div className="flex min-h-screen bg-[#09090b] text-[#fafafa]">
      <Sidebar
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        dataSource={state.source}
        todayReservasCount={todayReservasCount}
        expiringMembersCount={expiringMembersCount}
        onResetDemo={handleResetDemo}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          activeRole={activeRole}
          onSelectRole={setActiveRole}
          activeClient={activeClient}
          todayFormatted={mounted ? todayFormatted : "Hoy"}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8"
        >
          {activeRole === "cliente" && (
            <ClientView
              espacios={state.espacios}
              reservas={state.reservas}
              activeClient={activeClient}
              today={today}
              onSelectSpaceToBook={setSelectedSpace}
            />
          )}

          {activeRole === "recepcion" && (
            <ReceptionView
              espacios={state.espacios}
              clientes={state.clientes}
              reservas={state.reservas}
              today={today}
              onUpdateStatus={handleUpdateReservaStatus}
            />
          )}

          {activeRole === "admin" && (
            <AdminView
              espacios={state.espacios}
              clientes={state.clientes}
              reservas={state.reservas}
              today={today}
              onSendReminder={handleSendReminder}
            />
          )}
        </main>
      </div>

      {selectedSpace && (
        <BookingModal
          espacio={selectedSpace}
          activeClient={activeClient}
          reservas={state.reservas}
          today={today}
          onClose={() => setSelectedSpace(null)}
          onConfirm={handleConfirmBooking}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
