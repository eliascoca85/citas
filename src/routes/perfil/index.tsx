import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/perfil/")({
  component: PerfilResumen,
  head: () => ({ meta: [{ title: "Mi resumen — L'Élite" }] }),
});

function PerfilResumen() {
  const { companion } = Route.useRouteContext();

  const stats = [
    { label: "Visitas del perfil (7d)", value: "318", trend: "+12%" },
    { label: "Reservas este mes", value: "9", trend: "+2" },
    { label: "Reservas pendientes", value: "2", trend: "Confirmar" },
    { label: "Valoración media", value: "4.9", trend: "★ 42 reseñas" },
  ];

  const upcoming = [
    { time: "22:00 · Hoy", client: "Cliente VIP #4821", status: "Confirmada" },
    { time: "01:30 · Mañana", client: "Cliente VIP #3392", status: "Pendiente" },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-4xl tracking-tighter">
          Hola, <span className="italic text-gold">{companion.name}</span>.
        </h1>
        <p className="text-white/50 mt-2 text-sm">
          Este es el resumen de tu perfil público ·{" "}
          {new Date().toLocaleDateString("es-ES", { dateStyle: "full" })}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="border border-white/5 bg-card/40 p-6 hover:border-gold/30 transition-colors"
          >
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">{s.label}</p>
            <p className="font-display text-4xl italic text-white mt-3">{s.value}</p>
            <p className="text-[11px] text-gold mt-2">{s.trend}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Previsualización del perfil público */}
        <div className="lg:col-span-1 border border-white/5 bg-card/40 p-6">
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-4">
            Así te ve el cliente
          </p>
          <img
            src={companion.image}
            alt={companion.name}
            className="w-full h-48 object-cover grayscale mb-4"
          />
          <h3 className="font-display text-2xl">{companion.name}</h3>
          <p className="text-[10px] uppercase tracking-[0.25em] text-white/40 mt-1">
            {companion.city} ·{" "}
            <span className={companion.available ? "text-emerald-400" : "text-white/30"}>
              {companion.available ? "Disponible" : "Ocupada"}
            </span>
          </p>
          <p className="text-white/60 text-sm mt-4 leading-relaxed">{companion.bio}</p>
          <p className="font-display italic text-gold text-2xl mt-4">€{companion.hourly}/h</p>
          <div className="mt-6">
            <Link
              to="/perfil/editar"
              className="inline-flex text-[11px] uppercase tracking-[0.25em] text-white/80 border border-gold/40 px-4 py-2 hover:bg-gold hover:text-primary-foreground transition-all"
            >
              Editar perfil
            </Link>
          </div>
        </div>

        {/* Próximas reservas */}
        <div className="lg:col-span-2 border border-white/5 bg-card/40 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl">Próximas reservas</h2>
            <Link
              to="/perfil/reservas"
              className="text-[10px] uppercase tracking-[0.25em] text-white/40 hover:text-gold transition-colors"
            >
              Ver todas →
            </Link>
          </div>
          <div className="space-y-4">
            {upcoming.map((r, i) => (
              <div
                key={i}
                className="border-l-2 border-gold/40 pl-4 py-2 hover:border-gold transition-colors"
              >
                <p className="text-white/90">{r.client}</p>
                <p className="text-[10px] uppercase tracking-[0.25em] text-white/40 mt-1">
                  {r.time} · {r.status}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
