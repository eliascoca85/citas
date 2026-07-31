import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(3, "Mínimo 3 caracteres.")
  .max(30, "Máximo 30 caracteres.")
  .regex(/^[a-zA-Z0-9_-]+$/, "Sólo letras, números, '-' y '_'.");

export const passwordSchema = z
  .string()
  .min(6, "Mínimo 6 caracteres.")
  .max(72, "Máximo 72 caracteres.");

export const AddCompanionInput = z.object({
  username: usernameSchema,
  password: passwordSchema,
});
export type AddCompanionInput = z.infer<typeof AddCompanionInput>;

export const SetStatusInput = z.object({
  id: z.string().min(1),
  available: z.boolean(),
});
export type SetStatusInput = z.infer<typeof SetStatusInput>;

export const RemoveCompanionInput = z.object({
  id: z.string().min(1),
});
export type RemoveCompanionInput = z.infer<typeof RemoveCompanionInput>;

export type Duration = (typeof DURATION_VALUES)[number];
export const DURATION_VALUES = ["1h", "2h", "velada", "noche"] as const;

export const CreateBookingInput = z.object({
  companionId: z.string().min(1, "Selecciona una acompañante."),
  clientRef: z.string().min(1, "Indica la referencia del cliente.").max(80),
  duration: z.enum(DURATION_VALUES),
  immediate: z.boolean(),
});
export type CreateBookingInput = z.infer<typeof CreateBookingInput>;

export const BOOKING_STATUS_VALUES = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
] as const;

export const ChangeBookingStatusInput = z.object({
  bookingId: z.string().min(1),
  status: z.enum(BOOKING_STATUS_VALUES),
});
export type ChangeBookingStatusInput = z.infer<typeof ChangeBookingStatusInput>;
