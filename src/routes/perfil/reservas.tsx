import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/perfil/reservas")({
  component: MisReservas,
  head: () => ({ meta: [{ title: "Mis reservas — L'Élite" }] }),
});

const bookings = [
  {
    id: "r-4821",
    client: "Cliente VIP #4821",
    when: "Hoy · 22:00",
    duration: "2 h",
    status: "Confirmada",
    total: "€900",
  },
  {
    id: "r-3392",
    client: "Cliente VIP #3392",
    when: "Mañana · 01:30",
    duration: "Velada (4h)",
    status: "Pendiente",
    total: "€1.400",
  },
  {
    id: "r-1104",
    client: "Cliente VIP #1104",
    when: "Sábado · 20:00",
    duration: "1 h",
    status: "Confirmada",
    total: "€600",
  },
  {
    id: "r-2070",
    client: "Cliente VIP #2070",
    when: "Lun 14 · 18:00",
    duration: "Noche (12h)",
    status: "Pendiente",
    total: "€2.800",
  },
];

function MisReservas() {
  const { companion } = Route.useRouteContext();

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-4xl tracking-tighter">Mis reservas</h1>
        <p className="text-white/50 mt-2 text-sm">
          {companion.name} · gestiona y confirma las solicitudes entrantes.
        </p>
      </div>

      <div className="border border-white/5 bg-card/40">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.25em] text-white/40">
              <th className="py-3 px-4 text-left font-medium">Cliente</th>
              <th className="py-3 px-4 text-left font-medium">Cuándo</th>
              <th className="py-3 px-4 text-left font-medium">Duración</th>
              <th className="py-3 px-4 text-left font-medium">Estado</th>
              <th className="py-3 px-4 text-right font-medium">Total</th>
              <th className="py-3 px-4 text-right font-medium">Acción</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-white/5">
                <td className="py-4 px-4 text-white/90">{b.client}</td>
                <td className="py-4 px-4 text-white/60">{b.when}</td>
                <td className="py-4 px-4 text-white/60">{b.duration}</td>
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center gap-2 text-white/70 ${
                      b.status === "Confirmada" ? "text-emerald-400" : "text-gold"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        b.status === "Confirmada" ? "bg-emerald-400" : "bg-gold"
                      }`}
                    />
                    {b.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-right font-display italic text-gold">{b.total}</td>
                <td className="py-4 px-4 text-right">
                  <button
                    disabled={b.status === "Confirmada"}
                    className="text-[11px] uppercase tracking-[0.25em] text-white/50 hover:text-gold transition-colors disabled:opacity-30"
                  >
                    {b.status === "Confirmada" ? "Confirmada" : "Confirmar"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
