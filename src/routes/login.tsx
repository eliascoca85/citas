import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { login, type Role } from "@/lib/auth";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  component: LoginPage,
  head: () => ({
    meta: [{ title: "Acceso — L'Élite" }, { name: "robots", content: "noindex, nofollow" }],
  }),
});

function LoginPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await login({ data: { username, password } });
      if (!res.ok) {
        setError(res.error ?? "No se pudo iniciar sesión.");
        return;
      }
      const target = redirect?.trim().length ? redirect : roleHome(res.role as Role);
      navigate({ to: target });
    } catch {
      setError("Ocurrió un error de red. Inténtelo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background text-foreground px-6 py-20 overflow-hidden">
      <div className="absolute inset-0 opacity-30 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--gold)_0%,_transparent_55%)]" />
      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="font-display italic text-3xl text-gold tracking-tighter block text-center mb-10"
        >
          L'Élite
        </Link>

        <div className="border border-white/10 bg-card/40 backdrop-blur-sm p-10">
          <span className="text-gold text-[11px] uppercase tracking-[0.4em] block text-center mb-4">
            — Acceso privado
          </span>
          <h1 className="font-display text-3xl tracking-tighter text-center mb-2">
            Su discreción<span className="italic text-gold">,</span> nuestra confianza.
          </h1>
          <p className="text-white/50 text-sm text-center mb-8">
            Identifíquese para acceder a su panel.
          </p>

          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label className="text-[10px] uppercase tracking-[0.3em] text-white/50 mb-2 block">
                Usuario
              </label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                className="w-full bg-transparent border border-white/10 focus:border-gold/60 outline-none px-4 py-3 text-white/90 transition-colors"
                placeholder="admin · elena · sofia · isabella"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.3em] text-white/50 mb-2 block">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="w-full bg-transparent border border-white/10 focus:border-gold/60 outline-none px-4 py-3 text-white/90 transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-[11px] uppercase tracking-[0.2em] text-destructive border-b border-destructive/40 pb-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gold text-primary-foreground text-[11px] uppercase font-semibold tracking-[0.3em] hover:bg-gold-soft transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Verificando…" : "Entrar"}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <Link
              to="/"
              className="text-[10px] uppercase tracking-[0.3em] text-white/40 hover:text-gold transition-colors"
            >
              ← Volver al sitio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function roleHome(role: Role): string {
  return role === "admin" ? "/admin" : "/perfil";
}
