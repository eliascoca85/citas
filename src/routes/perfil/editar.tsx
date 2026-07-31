import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import type { Companion } from "@/data/companions";

export const Route = createFileRoute("/perfil/editar")({
  component: EditarPerfil,
  head: () => ({ meta: [{ title: "Editar perfil — L'Élite" }] }),
});

/** Persistencia local (scaffold): sin DB guardamos overrides en localStorage. */
function loadOverrides(id: string): Partial<Companion> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(`lelite:perfil:${id}`);
    return raw ? (JSON.parse(raw) as Partial<Companion>) : {};
  } catch {
    return {};
  }
}
function saveOverrides(id: string, data: Partial<Companion>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`lelite:perfil:${id}`, JSON.stringify(data));
}

function EditarPerfil() {
  const { companion } = Route.useRouteContext();
  const [form, setForm] = useState<Companion>(() => ({
    ...companion,
    ...loadOverrides(companion.id),
  }));
  const [languagesText, setLanguagesText] = useState(() => (form.languages ?? []).join(", "));

  function set<K extends keyof Companion>(key: K, value: Companion[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const persisted: Partial<Companion> = {
      ...form,
      languages: languagesText
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean),
    };
    saveOverrides(companion.id, persisted);
    setForm((f) => ({ ...f, languages: persisted.languages! }));
    toast.success("Perfil actualizado", {
      description: "Tus cambios se guardaron (demo · solo en este navegador).",
    });
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-4xl tracking-tighter">Editar perfil</h1>
        <p className="text-white/50 mt-2 text-sm">
          Modifica los datos que verán los clientes en tu ficha pública.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="Nombre">
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Etiqueta (p. ej. Featured / Travel Ready)">
            <input
              value={form.tag}
              onChange={(e) => set("tag", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Edad">
            <input
              type="number"
              value={form.age}
              onChange={(e) => set("age", Number(e.target.value))}
              className={inputCls}
            />
          </Field>
          <Field label="Altura">
            <input
              value={form.height}
              onChange={(e) => set("height", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Ciudad · zona">
            <input
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Tarifa por hora (€)">
            <input
              type="number"
              value={form.hourly}
              onChange={(e) => set("hourly", Number(e.target.value))}
              className={inputCls}
            />
          </Field>
          <Field label="Idiomas (separados por coma)">
            <input
              value={languagesText}
              onChange={(e) => setLanguagesText(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="URL de la foto">
            <input
              value={form.image}
              onChange={(e) => set("image", e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>

        <Field label="Biografía">
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => set("bio", e.target.value)}
            className="w-full bg-transparent border border-white/10 focus:border-gold/60 outline-none px-4 py-3 text-white/90 transition-colors resize-none"
          />
        </Field>

        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) => set("available", e.target.checked)}
            className="size-4 accent-[var(--gold)]"
          />
          <span className="text-sm text-white/80">Disponible para reservas ahora mismo</span>
        </label>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="px-8 py-4 bg-gold text-primary-foreground text-[11px] uppercase font-semibold tracking-[0.3em] hover:bg-gold-soft transition-colors"
          >
            Guardar cambios
          </button>
          <button
            type="button"
            onClick={() => {
              setForm({ ...companion });
              setLanguagesText((companion.languages ?? []).join(", "));
              saveOverrides(companion.id, {});
              toast.info("Cambios descartados", {
                description: "Restaurado al perfil original.",
              });
            }}
            className="text-[11px] uppercase tracking-[0.3em] text-white/50 hover:text-gold transition-colors"
          >
            Descartar
          </button>
        </div>
      </form>
    </div>
  );
}

const inputCls =
  "w-full bg-transparent border border-white/10 focus:border-gold/60 outline-none px-4 py-3 text-white/90 transition-colors";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-[0.3em] text-white/50 mb-2 block">
        {label}
      </label>
      {children}
    </div>
  );
}
