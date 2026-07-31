import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { StatusPill } from "@/components/admin/StatusPill";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { changeBookingStatusFn, setCompanionStatus } from "@/lib/admin-fns";
import {
  adminBookingsKey,
  adminBookingsQuery,
  adminCompanionsKey,
  adminCompanionsQuery,
  adminRootKey,
} from "@/lib/admin-queries";
import type { AdminBooking, BookingStatus } from "@/lib/store";
import { BOOKING_STATUS_VALUES } from "@/lib/validation";

export const Route = createFileRoute("/admin/")({
  loader: ({ context }) => {
    void context.queryClient.ensureQueryData(adminCompanionsQuery());
    void context.queryClient.ensureQueryData(adminBookingsQuery());
  },
  component: Dashboard,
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

function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Dashboard() {
  const companions = useSuspenseQuery(adminCompanionsQuery()).data;
  const bookings = useSuspenseQuery(adminBookingsQuery()).data;

  const queryClient = useQueryClient();
  const statusMutation = useMutation({
    mutationFn: (vars: { id: string; available: boolean }) =>
      setCompanionStatus({ data: vars }),
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error ? err.message : "No se pudo cambiar el estado.",
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminCompanionsKey });
      void queryClient.invalidateQueries({ queryKey: adminBookingsKey });
      void queryClient.invalidateQueries({ queryKey: adminRootKey });
    },
  });

  const bookingStatusMutation = useMutation({
    mutationFn: (vars: { bookingId: string; status: BookingStatus }) =>
      changeBookingStatusFn({ data: vars }),
    onSuccess: (res: { companionFreed?: boolean; companionClaimed?: boolean }) => {
      let extra = "";
      if (res.companionFreed) extra = " Acompañante marcada como disponible.";
      if (res.companionClaimed) extra = " Acompañante marcada como ocupada.";
      toast.success(`Estado de reserva actualizado.${extra}`);
      void queryClient.invalidateQueries({ queryKey: adminBookingsKey });
      void queryClient.invalidateQueries({ queryKey: adminCompanionsKey });
      void queryClient.invalidateQueries({ queryKey: adminRootKey });
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error ? err.message : "No se pudo actualizar la reserva.",
      );
    },
  });

  const pendingVars = statusMutation.isPending
    ? statusMutation.variables
    : null;
  const upcoming = bookings.slice(0, 3);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-4xl tracking-tighter">
          Buenas noches, <span className="italic text-gold">Admin</span>.
       </h1>
        <p className="text-white/50 mt-2 text-sm">
          Resumen del rendimiento de la agencia ·{" "}
          {new Date().toLocaleDateString("es-ES", { dateStyle: "full" })}
       </p>
     </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 border border-white/5 bg-card/40 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl">Perfiles recientes</h2>
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">
              {companions.length} en cartera · click para editar
           </span>
         </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.25em] text-white/40">
                <th className="py-3 text-left font-medium"> Nombre</th>
                <th className="py-3 text-left font-medium">Estado</th>
                <th className="py-3 text-left font-medium">Tarifa</th>
             </tr>
           </thead>
            <tbody className="text-sm">
              {companions.map((c) => (
                <tr key={c.id} className="border-b border-white/5">
                  <td className="py-4 flex items-center gap-3">
                    <img
                      src={c.image}
                      alt=""
                      className="size-9 object-cover rounded-full grayscale"
                      loading="lazy"
                    />
                    <span className="text-white/90">{c.name}</span>
                 </td>
                  <td className="py-4">
                    <StatusPill
                      available={c.available}
                      pending={pendingVars?.id === c.id}
                      onToggle={() =>
                        statusMutation.mutate({
                          id: c.id,
                          available: !c.available,
                        })
                      }
                    />
                 </td>
                  <td className="py-4 text-gold font-display italic">
                    €{c.hourly}
                 </td>
               </tr>
              ))}
           </tbody>
         </table>
       </div>

        <div className="border border-white/5 bg-card/40 p-6">
          <h2 className="font-display text-2xl mb-6">Próximas reservas</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-white/40">
              No hay reservas todavía. Crea una desde la sección de Reservas.
           </p>
          ) : (
            <div className="space-y-4">
              {upcoming.map((b) => {
                const companion = companions.find(
                  (c) => c.id === b.companionId,
                );
                return (
                  <div
                    key={b.id}
                    className="border-l-2 border-gold/40 pl-4 py-2 hover:border-gold transition-colors"
                  >
                    <p className="text-white/90">
                      {companion?.name ?? b.companionId}
                   </p>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-white/40 mt-1">
                      {fmtDateTime(b.when)} · {b.clientRef}
                   </p>
                    <div className="mt-2">
                      <Select
                        value={b.status}
                        disabled={
                          bookingStatusMutation.isPending &&
                          bookingStatusMutation.variables?.bookingId === b.id
                        }
                        onValueChange={(val) =>
                          bookingStatusMutation.mutate({
                            bookingId: b.id,
                            status: val as BookingStatus,
                          })
                        }
                      >
                        <SelectTrigger
                          className={`h-7 w-[125px] border text-[9px] uppercase tracking-widest bg-transparent font-medium hover:border-gold/50 ${statusColor[b.status]}`}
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
                    </div>
                 </div>
                );
              })}
           </div>
          )}
       </div>
     </div>
   </div>
  );
}
