/**
 * Utilidades de sesión server-only.
 *
 * Este archivo solo se carga en el servidor. Lo importan dinámicamente
 * los handlers de `createServerFn` y las funciones `ensureAdmin` /
 * `requireAdmin` de otros módulos server-side.
 *
 * NO importar directamente desde código cliente — usa `createServerFn`
 * como fachada RPC.
 */
import {
  clearSession,
  getSession,
  updateSession,
} from "@tanstack/react-start/server";

import { bootstrapStore, getUserById } from "@/lib/store";
import type { SessionUser } from "@/lib/auth";

const SESSION_PASSWORD =
  process.env.AUTH_SESSION_PASSWORD ??
  "lelite-dev-session-secret-change-me-please-do-not-use-in-prod!!";

export const sessionConfig = {
  password: SESSION_PASSWORD,
  maxAge: 60 * 60 * 24 * 7,
  name: "lelite",
  cookie: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  },
};

/**
 * Lee la sesión directamente sin pasar por `createServerFn`. Se usa desde
 * `beforeLoad` y desde otros server fns que necesitan autorización.
 *
 * IMPORTANTE: solo puede llamarse en entorno servidor — NO en componentes
 * o código cliente. Para el cliente, usa `getSessionUser()` (server fn).
 */
export async function readSessionUser(): Promise<SessionUser | null> {
  await bootstrapStore();
  const session = await getSession(sessionConfig);
  const data = session.data as Partial<SessionUser>;
  if (!data.userId) return null;
  return {
    userId: data.userId,
    username: data.username ?? "",
    role: data.role ?? "companion",
    companionId: data.companionId,
  };
}

/** Escribe la sesión con los datos del usuario autenticado. */
export async function writeSession(user: SessionUser): Promise<void> {
  await updateSession(sessionConfig, user);
}

/** Destruye la sesión activa. */
export async function destroySession(): Promise<void> {
  await clearSession(sessionConfig);
}

/** Helper para otras fns server-side que necesitan re-exportar. */
export { getUserById };