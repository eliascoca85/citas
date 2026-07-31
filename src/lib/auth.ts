/**
 * Autenticación de L'Élite — tipos y server fns (fachada RPC).
 *
 * La lógica de sesión server-only (cookies, getSession, updateSession,
 * clearSession) vive en `@/lib/auth.server` y se importa dinámicamente
 * dentro de los handlers de `createServerFn`. Así el código cliente nunca
 * arrastra módulos de `@tanstack/react-start/server`.
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { verifyPassword } from "@/lib/password";
import { bootstrapStore, getUserByUsername } from "@/lib/store";
import { passwordSchema, usernameSchema } from "@/lib/validation";

// ---------------------------------------------------------------------------
// Tipos compartidos (cliente ↔ servidor)
// ---------------------------------------------------------------------------

export type Role = "admin" | "companion";

export interface SessionUser {
  userId: string;
  username: string;
  role: Role;
  companionId?: string;
}

export interface LoginResult {
  ok: boolean;
  role?: Role;
  username?: string;
  error?: string;
}

// ---------------------------------------------------------------------------
// Server fns — expuestas al cliente como RPC
// ---------------------------------------------------------------------------

/** Devuelve el usuario autenticado actual o null. Read-only (GET). */
export const getSessionUser = createServerFn({ method: "GET" }).handler(
  async (): Promise<SessionUser | null> => {
    const { readSessionUser } = await import("@/lib/auth.server");
    return readSessionUser();
  },
);

const loginSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

/** Valida credenciales y crea la sesión. Mutación (POST). */
export const login = createServerFn({ method: "POST" })
  .validator(loginSchema)
  .handler(async ({ data }): Promise<LoginResult> => {
    const { writeSession } = await import("@/lib/auth.server");
    await bootstrapStore();
    const rec = await getUserByUsername(data.username);
    if (!rec) return { ok: false, error: "Usuario o contraseña incorrectos." };
    const valid = await verifyPassword(data.password, rec.passwordHash);
    if (!valid) return { ok: false, error: "Usuario o contraseña incorrectos." };
    const sessionUser: SessionUser = {
      userId: rec.user.id,
      username: rec.user.username,
      role: rec.user.role,
      ...(rec.user.companionId ? { companionId: rec.user.companionId } : {}),
    };
    await writeSession(sessionUser);
    return { ok: true, role: rec.user.role, username: rec.user.username };
  },
);

/**
 * Devuelve el perfil de la acompañante asociada al usuario de la sesión.
 * Read-only (GET). Null si la sesión no es de tipo "companion" o no existe
 * el perfil en el store.
 */
export const getCompanionProfile = createServerFn({ method: "GET" }).handler(
  async (): Promise<import("@/data/companions").Companion | null> => {
    const { readSessionUser } = await import("@/lib/auth.server");
    const { getCompanion } = await import("@/lib/store");
    await bootstrapStore();
    const user = await readSessionUser();
    if (!user || user.role !== "companion" || !user.companionId) return null;
    return (await getCompanion(user.companionId)) ?? null;
  },
);

/** Cierra la sesión. Mutación (POST). */
export const logout = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: true }> => {
    const { destroySession } = await import("@/lib/auth.server");
    await destroySession();
    return { ok: true };
  },
);