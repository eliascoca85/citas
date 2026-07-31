/**
 * Pill clickeable que alterna el estado `available` de una acompañante.
 *
 * Lo usan Dashboard y la lista de Acompañantes. El click llama a una
 * mutación (pasada por prop); mientras está en vuelo hace spinner y se
 * deshabilita para evitar doble disparo.
 */
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

export interface StatusPillProps {
  available: boolean;
  pending: boolean;
  onToggle: () => void;
}

export function StatusPill({ available, pending, onToggle }: StatusPillProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={pending}
      aria-pressed={available}
      aria-busy={pending}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        available
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15"
          : "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15",
        pending && "opacity-60 cursor-not-allowed",
      )}
    >
      {pending ? (
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            available ? "bg-emerald-400" : "bg-amber-400",
          )}
        />
      )}
      {available ? "Disponible" : "Ocupada"}
   </button>
  );
}
