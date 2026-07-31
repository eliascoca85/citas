/**
 * Server fns del panel de administración.
 *
 * Cada mutación opera sobre el store. El cliente invalida manualmente las
 * queries (`queryClient.invalidateQueries(adminDataKey)`) tras recibirlas
 * para refrescar la UI.
 */
import { createServerFn } from "@tanstack/react-start";

import {
  addCompanionRecord,
  bootstrapStore,
  createBooking,
  removeCompanionRecord,
  setCompanionAvailable,
  updateBookingStatus,
} from "@/lib/store";
import {
  AddCompanionInput,
  ChangeBookingStatusInput,
  CreateBookingInput,
  RemoveCompanionInput,
  SetStatusInput,
} from "@/lib/validation";

/**
 * Garantiza que la llamada la hace un admin. Lanza si no lo es.
 */
async function requireAdmin(): Promise<void> {
  const { readSessionUser } = await import("@/lib/auth.server");
  await bootstrapStore();
  const session = await readSessionUser();
  if (!session || session.role !== "admin") {
    throw new Error("No autorizado.");
  }
}

export const setCompanionStatus = createServerFn({ method: "POST" })
  .validator(SetStatusInput)
  .handler(async ({ data }) => {
    await requireAdmin();
    const ok = await setCompanionAvailable(data.id, data.available);
    if (!ok) throw new Error("Perfil no encontrado.");
    return { ok: true as const };
  });

export const addCompanionProfile = createServerFn({ method: "POST" })
  .validator(AddCompanionInput)
  .handler(async ({ data }) => {
    await requireAdmin();
    const result = await addCompanionRecord({
      username: data.username,
      password: data.password,
    });
    return { ok: true as const, companion: result.companion };
  });

export const removeCompanion = createServerFn({ method: "POST" })
  .validator(RemoveCompanionInput)
  .handler(async ({ data }) => {
    await requireAdmin();
    const result = await removeCompanionRecord(data.id);
    if (!result.companionRemoved) {
      throw new Error("Perfil no encontrado.");
    }
    return {
      ok: true as const,
      removedUsername: result.removedUsername,
    };
  });

export const createBookingFn = createServerFn({ method: "POST" })
  .validator(CreateBookingInput)
  .handler(async ({ data }) => {
    await requireAdmin();
    // `immediate` marca la hora actual; si no, también hoy por defecto
    // (el admin no está eligiendo fecha exacta — el plan no lo recoge).
    const when = new Date().toISOString();
    const result = await createBooking({
      companionId: data.companionId,
      clientRef: data.clientRef,
      when,
      duration: data.duration,
      // La reserva nueva nace como confirmada → acompañante pasa a ocupada.
      status: "confirmed",
    });
    return result;
  });

export const changeBookingStatusFn = createServerFn({ method: "POST" })
  .validator(ChangeBookingStatusInput)
  .handler(async ({ data }) => {
    await requireAdmin();
    const result = await updateBookingStatus(data.bookingId, data.status);
    return result;
  });