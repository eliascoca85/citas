import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { CreateProfileDialog } from "@/components/admin/CreateProfileDialog";
import { StatusPill } from "@/components/admin/StatusPill";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  addCompanionProfile,
  removeCompanion,
  setCompanionStatus,
} from "@/lib/admin-fns";
import {
  adminCompanionsKey,
  adminCompanionsQuery,
  adminRootKey,
} from "@/lib/admin-queries";

export const Route = createFileRoute("/admin/companions")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(adminCompanionsQuery()),
  component: CompanionsAdmin,
});

type SortKey = "all" | "available" | "occupied";

const sortLabel: Record<SortKey, string> = {
  all: "Todas",
  available: "Disponibles primero",
  occupied: "Ocupadas primero",
};

function CompanionsAdmin() {
  const companions = useSuspenseQuery(adminCompanionsQuery()).data;
  const [sortKey, setSortKey] = React.useState<SortKey>("all");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [toDelete, setToDelete] = React.useState<
    { id: string; name: string } | null
  >(null);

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
      void queryClient.invalidateQueries({ queryKey: adminRootKey });
    },
  });

  const createMutation = useMutation({
    mutationFn: (vals: { username: string; password: string }) =>
      addCompanionProfile({ data: vals }),
    onSuccess: (res: { companion: { name: string } }) => {
      toast.success(`Perfil creado: ${res.companion.name}.`);
      setCreateOpen(false);
      void queryClient.invalidateQueries({ queryKey: adminCompanionsKey });
      void queryClient.invalidateQueries({ queryKey: adminRootKey });
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error ? err.message : "No se pudo crear el perfil.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeCompanion({ data: { id } }),
    onSuccess: (res: { removedUsername?: string | null }) => {
      toast.success(
        res.removedUsername
          ? `Eliminado: ${res.removedUsername}.`
          : "Perfil eliminado.",
      );
      setToDelete(null);
      void queryClient.invalidateQueries({ queryKey: adminCompanionsKey });
      void queryClient.invalidateQueries({ queryKey: adminRootKey });
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error ? err.message : "No se pudo eliminar el perfil.",
      );
    },
  });

  const sorted = React.useMemo(() => {
    const arr = [...companions];
    if (sortKey === "available") {
      arr.sort((a, b) => Number(b.available) - Number(a.available));
    } else if (sortKey === "occupied") {
      arr.sort((a, b) => Number(a.available) - Number(b.available));
    }
    return arr;
  }, [companions, sortKey]);

  const pendingStatusId = statusMutation.isPending
    ? statusMutation.variables?.id
    : null;
  const pendingDeleteId = deleteMutation.isPending
    ? (deleteMutation.variables as string | undefined)
    : null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-tighter">
            Acompañantes
         </h1>
          <p className="text-white/50 mt-2 text-sm">
            Gestione perfiles, fotos, tarifas y disponibilidad.
         </p>
       </div>
        <div className="flex items-center gap-3">
          <Select
            value={sortKey}
            onValueChange={(v) => setSortKey(v as SortKey)}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue />
           </SelectTrigger>
            <SelectContent>
              {(Object.keys(sortLabel) as SortKey[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {sortLabel[k]}
               </SelectItem>
              ))}
           </SelectContent>
         </Select>
          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="bg-gold text-primary-foreground px-6 py-3 text-[11px] uppercase tracking-[0.3em] font-semibold hover:bg-gold-soft transition-colors"
          >
            + Nuevo perfil
         </Button>
       </div>
     </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-white/40 border border-white/5 bg-card/40 p-8 text-center">
          No hay perfiles en cartera. Crea uno nuevo para empezar.
       </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sorted.map((c) => (
            <article
              key={c.id}
              className="border border-white/5 bg-card/40 overflow-hidden group"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={c.image}
                  alt={c.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
             </div>
              <div className="p-5 space-y-3">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-2xl">{c.name}</h3>
                  <span className="text-gold font-display italic text-xl">
                    €{c.hourly}
                 </span>
               </div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                  {c.age} años · {c.city}
               </p>
                <div className="flex items-center justify-between gap-2 text-sm text-white/70">
                  <StatusPill
                    available={c.available}
                    pending={pendingStatusId === c.id}
                    onToggle={() =>
                      statusMutation.mutate({
                        id: c.id,
                        available: !c.available,
                      })
                    }
                  />
               </div>
                <div className="flex gap-2 pt-3 border-t border-white/5">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 border-white/10 text-[10px] uppercase tracking-[0.25em] py-2 hover:border-gold hover:text-gold"
                    disabled
                  >
                    Editar
                 </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1 text-[10px] uppercase tracking-[0.25em] py-2 text-white/40 hover:text-red-400 hover:bg-red-500/10"
                    onClick={() => setToDelete({ id: c.id, name: c.name })}
                    disabled={pendingDeleteId === c.id}
                  >
                    {pendingDeleteId === c.id ? "Eliminando…" : "Eliminar"}
                 </Button>
               </div>
             </div>
           </article>
          ))}
       </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Eliminar perfil"
        description={
          <p>
            Se va a eliminar <strong>{toDelete?.name}</strong>. Esta acción no
            se puede deshacer y la acompañante será desconectada si tiene la
            sesión abierta.
         </p>
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        destructive
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (toDelete) deleteMutation.mutate(toDelete.id);
        }}
      />

      <CreateProfileDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        pending={createMutation.isPending}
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
