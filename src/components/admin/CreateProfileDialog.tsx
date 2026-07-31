/**
 * Diálogo para crear un perfil de acompañante.
 *
 * Sólo pide `username` y `password` (lo demás lo rellenará la acompañante
 * en `/perfil/editar`). El submit llama a `addCompanionProfile` y muestra
 * un toast con el resultado.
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

export interface CreateProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  onSubmit: (values: { username: string; password: string }) => void;
  /** Mensaje de error del server fn, si lo hay. */
  error?: string | null;
}

export function CreateProfileDialog({
  open,
  onOpenChange,
  pending,
  onSubmit,
  error,
}: CreateProfileDialogProps) {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");

  // Limpia el formulario al cerrarse para no recordar credenciales.
  React.useEffect(() => {
    if (!open) {
      setUsername("");
      setPassword("");
    }
  }, [open]);

  const canSubmit =
    username.trim().length >= 3 &&
    password.length >= 6 &&
    /^[a-zA-Z0-9_-]+$/.test(username);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || pending) return;
    onSubmit({ username: username.trim().toLowerCase(), password });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo perfil de acompañante</DialogTitle>
          <DialogDescription asChild>
            <div>
              Crea las credenciales. La acompañante podrá completar su
              información desde el portal de perfil tras iniciar sesión.
           </div>
         </DialogDescription>
       </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="np-username">Usuario</Label>
            <Input
              id="np-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ej. martina"
              autoComplete="off"
              required
            />
        </div>
          <div className="grid gap-2">
            <Label htmlFor="np-password">Contraseña</Label>
            <Input
              id="np-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="mínimo 6 caracteres"
              autoComplete="new-password"
              required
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
              {pending ? "Creando…" : "Crear perfil"}
           </Button>
         </DialogFooter>
       </form>
    </DialogContent>
  </Dialog>
  );
}
