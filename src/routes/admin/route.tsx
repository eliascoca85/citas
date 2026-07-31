import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getSessionUser } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      throw redirect({ to: "/login", search: { redirect: "/admin" } });
    }
    return { user };
  },
  component: AdminLayout,
  head: () => ({
    meta: [{ title: "Panel Admin — L'Élite" }, { name: "robots", content: "noindex, nofollow" }],
  }),
});

function AdminLayout() {
  const { user } = Route.useRouteContext();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar username={user.username} />
      <main className="flex-1 min-w-0">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8">
          <div className="text-[11px] uppercase tracking-[0.3em] text-white/50">
            Panel Administrativo
          </div>
          <div className="flex items-center gap-4">
            <span className="size-2 bg-emerald-400 rounded-full shadow-[0_0_10px] shadow-emerald-400/60" />
            <span className="text-[10px] uppercase tracking-[0.25em] text-white/50">
              Sistemas en línea
            </span>
            <div className="ml-6 flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">
                {user.username}
              </span>
              <div className="size-8 rounded-full bg-gold/20 border border-gold/40 grid place-items-center text-gold text-xs font-semibold uppercase">
                {user.username.slice(0, 1)}
              </div>
            </div>
          </div>
        </header>
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
