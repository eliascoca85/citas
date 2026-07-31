/**
 * Server fns de lectura (GET) para el panel de administración.
 *
 * Se usan desde `react-query` con `useSuspenseQuery`. Todas comparten la
 * misma `queryKey` raíz `["admin"]` para que `invalidate` las refresque
 * juntas tras cualquier mutación.
 */
import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";

import {
  bootstrapStore,
  getAllBookings,
  getAllCompanions,
} from "@/lib/store";
import type { AdminBooking } from "@/lib/store";
import type { Companion } from "@/data/companions";

export const adminCompanionsKey = ["admin", "companions"] as const;
export const adminBookingsKey = ["admin", "bookings"] as const;
export const adminRootKey = ["admin"] as const;

async function ensureAdmin() {
  const { readSessionUser } = await import("@/lib/auth.server");
  await bootstrapStore();
  const session = await readSessionUser();
  if (!session || session.role !== "admin") {
    throw new Error("No autorizado.");
  }
}

export const fetchAdminCompanions = createServerFn({ method: "GET" }).handler(
  async (): Promise<Companion[]> => {
    await ensureAdmin();
    return await getAllCompanions();
  },
);

export const fetchAdminBookings = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminBooking[]> => {
    await ensureAdmin();
    return await getAllBookings();
  },
);

export function adminCompanionsQuery() {
  return queryOptions({
    queryKey: adminCompanionsKey,
    queryFn: () => fetchAdminCompanions(),
  });
}

export function adminBookingsQuery() {
  return queryOptions({
    queryKey: adminBookingsKey,
    queryFn: () => fetchAdminBookings(),
  });
}