/**
 * Diálogo para crear una reserva desde el admin.
 *
 * Si `immediate` está activado marca `when = ahora`. La duración actual
 * marca cuántas horas se reservan, pero la acompañante automáticamente
 * pasa a `available = false` al guardar.
 */
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Companion } from "@/data/companions";
import { DURATION_VALUES, type Duration } from "@/lib/validation";

export interface CreateBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  /** Companions disponibles ahora mismo; si no hay se muestra mensaje. */
  availableCompanions: Companion[];
  onSubmit: (values: {
    companionId: string;
    clientRef: string;
    duration: Duration;
    immediate: boolean;
  }) => void;
  /** Mensaje de error del server fn. */
  error?: string | null;
}

const DURATION_LABELS: Record<Duration, string> = {
  "1h": "1 hora",
  "2h": "2 horas",
  velada: "Velada",
  noche: "Noche",
};

export function CreateBookingDialog({
  open,
  onOpenChange,
  pending,
  availableCompanions,
  onSubmit,
  error,
}: CreateBookingDialogProps) {
  const [companionId, setCompanionId] = React.useState("");
  const [clientRef, setClientRef] = React.useState("");
  const [duration, setDuration] = React.useState<Duration>("1h");
  const [immediate, setImmediate] = React.useState(true);

  // Reset al abrir / cerrar y volver a autoseleccionar la primera disponible.
  React.useEffect(() => {
    if (open) {
      setClientRef("");
      setDuration("1h");
      setImmediate(true);
      const first = availableCompanions[0]?.id ?? "";
      setCompanionId(first);
    }
  }, [open, availableCompanions]);

  const noAvailable = availableCompanions.length === 0;
  const canSubmit =
    !noAvailable && companionId.trim() !== "" && clientRef.trim() !== "";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || pending) return;
    onSubmit({
      companionId,
      clientRef: clientRef.trim(),
      duration,
      immediate,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva reserva</DialogTitle>
          <DialogDescription asChild>
            <div>
              Vincula una acompañante con un cliente. La acompañante seleccionada
              pasará automáticamente a “Ocupada”.
          </div>
        </DialogDescription>
      </DialogHeader>
        {noAvailable ? (
          <p className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
            No hay acompañantes disponibles. Marca alguna como disponible
            desde la sección de Acompañantes para poder crear una reserva.
        </p>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="cb-companion">Acompañante</Label>
              <Select value={companionId} onValueChange={setCompanionId}>
                <SelectTrigger id="cb-companion">
                  <SelectValue placeholder="Selecciona una acompañante" />
               </SelectTrigger>
                <SelectContent>
                  {availableCompanions.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                   </SelectItem>
                  ))}
               </SelectContent>
             </Select>
           </div>
            <div className="grid gap-2">
              <Label htmlFor="cb-client">Cliente / Referencia</Label>
              <Input
                id="cb-client"
                type="text"
                value={clientRef}
                onChange={(e) => setClientRef(e.target.value)}
                placeholder="ej. VIP #4821"
                maxLength={80}
                required
              />
           </div>
            <div className="grid gap-2">
              <Label htmlFor="cb-duration">Duración</Label>
              <Select
                value={duration}
                onValueChange={(v) => setDuration(v as Duration)}
              >
                <SelectTrigger id="cb-duration">
                  <SelectValue />
               </SelectTrigger>
                <SelectContent>
                  {DURATION_VALUES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {DURATION_LABELS[d]}
                   </SelectItem>
                  ))}
               </SelectContent>
             </Select>
           </div>
            <div className="flex items-center justify-between rounded-md border px-3 py-2">
              <div className="space-y-0.5">
                <Label htmlFor="cb-immediate">Encuentro ahora mismo</Label>
                <p className="text-xs text-muted-foreground">
                  Marca la hora de inicio al momento actual.
               </p>
             </div>
              <Switch
                id="cb-immediate"
                checked={immediate}
                onCheckedChange={setImmediate}
              />
           </div>
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
             </p>
            ) : null}
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={pending}
              >
                Cancelar
             </Button>
              <Button type="submit" disabled={!canSubmit || pending}>
                {pending ? "Creando…" : "Crear reserva"}
             </Button>
           </DialogFooter>
         </form>
        )}
        {noAvailable ? (
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cerrar
           </Button>
         </DialogFooter>
        ) : null}
     </DialogContent>
   </Dialog>
  );
}
