/**
 * Seeds de usuarios para el panel de administración y el portal de perfil de
 * las acompañantes.
 *
 * ⚠️ SCAFFOLD: server-only (solo se importa desde el store en el servidor).
 * Las contraseñas en plano aquí se hashean con `scrypt` la primera vez que
 * `bootstrapStore()` corre. Para producción mover a una base de datos real y
 * nunca versionar credenciales.
 */

export type Role = "admin" | "companion";

export interface User {
  /** Identificador estable. Para acompañantes coincide con el `id` del perfil. */
  id: string;
  /** Único, minúsculo, sin espacios (lo normaliza `addCompanionRecord`). */
  username: string;
  /** Solo se usa durante el bootstrap para derivar el hash. */
  password: string;
  role: Role;
  /** Para las acompañantes: id del perfil que gestionan. */
  companionId?: string;
}

export const users: User[] = [
  { id: "admin", username: "admin", password: "lelite-admin", role: "admin" },
  {
    id: "elena",
    username: "elena",
    password: "lelite-elena",
    role: "companion",
    companionId: "elena",
  },
  {
    id: "sofia",
    username: "sofia",
    password: "lelite-sofia",
    role: "companion",
    companionId: "sofia",
  },
  {
    id: "isabella",
    username: "isabella",
    password: "lelite-isabella",
    role: "companion",
    companionId: "isabella",
  },
];
