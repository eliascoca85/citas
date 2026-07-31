import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { toast } from "sonner";

import { CreateBookingDialog } from "@/components/admin/CreateBookingDialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { changeBookingStatusFn, createBookingFn } from "@/lib/admin-fns";
import {
  adminBookingsKey,
  adminBookingsQuery,
  adminCompanionsKey,
  adminCompanionsQuery,
  adminRootKey,
} from "@/lib/admin-queries";
import type { AdminBooking, BookingStatus } from "@/lib/store";
import { BOOKING_STATUS_VALUES, type Duration } from "@/lib/validation";

export const Route = createFileRoute("/admin/bookings")({
  loader: ({ context }) => {
    void context.queryClient.ensureQueryData(adminBookingsQuery());
    void context.queryClient.ensureQueryData(adminCompanionsQuery());
  },
  component: BookingsAdmin,
});

const statusLabel: Record<AdminBooking["status"], string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

const statusColor: Record<AdminBooking["status"], string> = {
  pending: "text-gold border-gold/30",
  confirmed: "text-emerald-400 border-emerald-400/30",
  cancelled: "text-red-400/70 border-red-400/30",
  completed: "text-white/60 border-white/20",
};

const durationLabel: Record<Duration, string> = {
  "1h": "1h",
  "2h": "2h",
  velada: "Velada",
  noche: "Noche",
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function BookingsAdmin() {
  const bookings = useSuspenseQuery(adminBookingsQuery()).data;
  const companions = useSuspenseQuery(adminCompanionsQuery()).data;
  const [createOpen, setCreateOpen] = React.useState(false);

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (vals: {
      companionId: string;
      clientRef: string;
      duration: Duration;
      immediate: boolean;
    }) => createBookingFn({ data: vals }),
    onSuccess: (res: { booking: AdminBooking; companionBecameUnavailable?: boolean }) => {
      const became = res.companionBecameUnavailable
        ? " Acompañante marcada como ocupada."
        : "";
      toast.success(`Reserva creada (${res.booking.id}).${became}`);
      setCreateOpen(false);
      void queryClient.invalidateQueries({ queryKey: adminBookingsKey });
      void queryClient.invalidateQueries({ queryKey: adminCompanionsKey });
      void queryClient.invalidateQueries({ queryKey: adminRootKey });
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error ? err.message : "No se pudo crear la reserva.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: (vars: { bookingId: string; status: BookingStatus }) =>
      changeBookingStatusFn({ data: vars }),
    onSuccess: (res: { companionFreed?: boolean; companionClaimed?: boolean }) => {
      let extra = "";
      if (res.companionFreed) extra = " Acompañante marcada como disponible.";
      if (res.companionClaimed) extra = " Acompañante marcada como ocupada.";
      toast.success(`Estado actualizado.${extra}`);
      void queryClient.invalidateQueries({ queryKey: adminBookingsKey });
      void queryClient.invalidateQueries({ queryKey: adminCompanionsKey });
      void queryClient.invalidateQueries({ queryKey: adminRootKey });
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error ? err.message : "No se pudo actualizar el estado.",
      );
    },
  });

  const availableCompanions = React.useMemo(
    () => companions.filter((c) => c.available),
    [companions],
  );

  const companionName = (id: string) =>
    companions.find((c) => c.id === id)?.name ?? id;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-tighter">Reservas</h1>
          <p className="text-white/50 mt-2 text-sm">
            Todas las solicitudes y reservas confirmadas.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="bg-gold text-primary-foreground px-6 py-3 text-[11px] uppercase tracking-[0.3em] font-semibold hover:bg-gold-soft transition-colors"
        >
          + Nueva reserva
        </Button>
      </div>

      <div className="border border-white/5 bg-card/40 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.25em] text-white/40 bg-black/20">
              <th className="py-4 px-6 text-left font-medium">Ref</th>
              <th className="py-4 px-6 text-left font-medium">Cliente</th>
              <th className="py-4 px-6 text-left font-medium">Acompañante</th>
              <th className="py-4 px-6 text-left font-medium">Fecha</th>
              <th className="py-4 px-6 text-left font-medium">Duración</th>
              <th className="py-4 px-6 text-left font-medium">Estado</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {bookings.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 px-6 text-center text-white/40"
                >
                  No hay reservas todavía.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr
                  key={b.id}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="py-5 px-6 font-mono text-white/60 text-xs">
                    {b.id}
                  </td>
                  <td className="py-5 px-6 text-white/90">{b.clientRef}</td>
                  <td className="py-5 px-6 text-gold font-display italic">
                    {companionName(b.companionId)}
                  </td>
                  <td className="py-5 px-6 text-white/70">{fmtDate(b.when)}</td>
                  <td className="py-5 px-6 text-white/70">
                    {durationLabel[b.duration]}
                  </td>
                  <td className="py-5 px-6">
                    <Select
                      value={b.status}
                      disabled={
                        statusMutation.isPending &&
                        statusMutation.variables?.bookingId === b.id
                      }
                      onValueChange={(val) =>
                        statusMutation.mutate({
                          bookingId: b.id,
                          status: val as BookingStatus,
                        })
                      }
                    >
                      <SelectTrigger
                        className={`h-8 w-[140px] border text-[10px] uppercase tracking-widest bg-transparent font-medium transition-colors hover:border-gold/50 ${statusColor[b.status]}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-white/10">
                        {BOOKING_STATUS_VALUES.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs">
                            {statusLabel[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <CreateBookingDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        pending={createMutation.isPending}
        availableCompanions={availableCompanions}
        error={
          createMutation.error instanceof Error
            ? createMutation.error.message
            : null
        }
        onSubmit={(vals) => createMutation.mutate(vals)}
      />
 </div>
  );
}
