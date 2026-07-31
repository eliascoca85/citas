import {
  Link,
  Outlet,
  createFileRoute,
  redirect,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";

import { getCompanionProfile, getSessionUser, logout } from "@/lib/auth";

export const Route = createFileRoute("/perfil")({
  beforeLoad: async () => {
    const user = await getSessionUser();
    if (!user || user.role !== "companion" || !user.companionId) {
      throw redirect({ to: "/login", search: { redirect: "/perfil" } });
    }
    const companion = await getCompanionProfile();
    if (!companion) {
      // Sesión inválida: el companionId no existe. Forzar re-login.
      throw redirect({ to: "/login", search: { redirect: "/perfil" } });
    }
    return { user, companion };
  },
  component: PerfilLayout,
  head: () => ({
    meta: [{ title: "Mi panel — L'Élite" }, { name: "robots", content: "noindex, nofollow" }],
  }),
});

const navItems = [
  { label: "Resumen", to: "/perfil" },
  { label: "Editar perfil", to: "/perfil/editar" },
  { label: "Reservas", to: "/perfil/reservas", badge: 2 },
] as const;

function PerfilLayout() {
  const { user, companion } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  async function onLogout() {
    await logout();
    navigate({ to: "/" });
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="w-64 shrink-0 border-r border-white/5 bg-sidebar min-h-screen sticky top-0 flex flex-col">
        <div className="px-6 py-8 border-b border-white/5">
          <Link to="/" className="font-display italic text-2xl text-gold tracking-tighter">
            L'Élite
          </Link>
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 mt-2">
            Portal de perfil
          </p>
        </div>

        <div className="px-6 py-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <img
              src={companion.image}
              alt=""
              className="size-11 rounded-full object-cover grayscale"
            />
            <div className="min-w-0">
              <p className="text-white/90 truncate">{companion.name}</p>
              <p className="text-[10px] uppercase tracking-[0.25em] text-white/40">
                {user.username}
              </p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-1 flex-1">
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/30 px-3 mb-4">Mi panel</p>
          {navItems.map((it) => {
            const active =
              it.to === "/perfil" ? pathname === "/perfil" : pathname.startsWith(it.to);
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`flex items-center justify-between px-3 py-2.5 text-sm rounded-sm transition-all ${
                  active
                    ? "bg-gold/10 text-gold border-l-2 border-gold"
                    : "text-white/60 hover:text-white hover:bg-white/5 border-l-2 border-transparent"
                }`}
              >
                <span>{it.label}</span>
                {"badge" in it && it.badge ? (
                  <span className="text-[10px] bg-gold text-primary-foreground px-1.5 py-0.5 font-semibold">
                    {it.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <button
            onClick={onLogout}
            className="block w-full text-left text-[10px] uppercase tracking-[0.3em] text-white/40 hover:text-gold transition-colors px-3 py-2"
          >
            Cerrar sesión
          </button>
          <Link
            to="/"
            className="block text-[10px] uppercase tracking-[0.3em] text-white/40 hover:text-gold transition-colors px-3 py-2"
          >
            ← Volver al sitio
          </Link>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8">
          <div className="text-[11px] uppercase tracking-[0.3em] text-white/50">Portal privado</div>
          <div className="flex items-center gap-4">
            <span className="size-2 bg-emerald-400 rounded-full shadow-[0_0_10px] shadow-emerald-400/60" />
            <span className="text-[10px] uppercase tracking-[0.25em] text-white/50">
              Sesión activa
            </span>
          </div>
        </header>
        <div className="p-8">
          <Outlet />
        </div>
      </main>
      <Toaster position="top-right" />
    </div>
  );
}
