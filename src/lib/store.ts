/**
 * Store PostgreSQL con Drizzle ORM.
 *
 * Persistencia real en base de datos PostgreSQL. Se sincroniza automáticamente
 * con la instancia PostgreSQL definida en `process.env.DATABASE_URL`.
 */
import { eq } from "drizzle-orm";

import { companions as seedCompanions, type Companion } from "@/data/companions";
import { users as seedUsers, type User } from "@/data/users";
import { db } from "@/db";
import { bookings, companions, users } from "@/db/schema";
import { hashPassword } from "@/lib/password";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type Duration = "1h" | "2h" | "velada" | "noche";

export interface AdminBooking {
  id: string;
  clientRef: string;
  companionId: string;
  /** ISO timestamp */
  when: string;
  duration: Duration;
  status: BookingStatus;
}

export interface UserRecord {
  user: User;
  /** scrypt(hex salt + hashed hex) */
  passwordHash: string;
}

let bootstrapped = false;

/**
 * Comprueba si la base de datos está vacía e inserta datos semilla en caso afirmativo.
 */
export async function bootstrapStore(): Promise<void> {
  if (bootstrapped) return;
  bootstrapped = true;

  try {
    const existingCompanions = await db.select().from(companions).limit(1);
    if (existingCompanions.length === 0) {
      // Semilla de Acompañantes
      for (const c of seedCompanions) {
        await db.insert(companions).values({
          id: c.id,
          name: c.name,
          age: c.age,
          height: c.height,
          city: c.city,
          tag: c.tag,
          hourly: c.hourly,
          image: c.image,
          available: c.available,
          languages: c.languages,
          bio: c.bio,
        }).onConflictDoNothing();
      }
    }

    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length === 0) {
      // Semilla de Usuarios
      for (const u of seedUsers) {
        const passwordHash = await hashPassword(u.password);
        await db.insert(users).values({
          id: u.id,
          username: u.username,
          passwordHash,
          role: u.role,
          companionId: u.companionId ?? null,
        }).onConflictDoNothing();
      }
    }

    const existingBookings = await db.select().from(bookings).limit(1);
    if (existingBookings.length === 0) {
      // Semilla de Reservas
      const now = Date.now();
      const HOUR = 60 * 60 * 1000;
      const initialBookings: AdminBooking[] = [
        {
          id: "B-4821",
          clientRef: "VIP #4821",
          companionId: "elena",
          when: new Date(now + 2 * HOUR).toISOString(),
          duration: "2h",
          status: "confirmed",
        },
        {
          id: "B-4820",
          clientRef: "VIP #3392",
          companionId: "isabella",
          when: new Date(now + 6 * HOUR).toISOString(),
          duration: "velada",
          status: "pending",
        },
        {
          id: "B-4819",
          clientRef: "VIP #1104",
          companionId: "sofia",
          when: new Date(now + 26 * HOUR).toISOString(),
          duration: "noche",
          status: "confirmed",
        },
        {
          id: "B-4818",
          clientRef: "VIP #2210",
          companionId: "elena",
          when: new Date(now + 50 * HOUR).toISOString(),
          duration: "1h",
          status: "cancelled",
        },
      ];

      for (const b of initialBookings) {
        await db.insert(bookings).values({
          id: b.id,
          clientRef: b.clientRef,
          companionId: b.companionId,
          when: b.when,
          duration: b.duration,
          status: b.status,
        }).onConflictDoNothing();
      }
    }
  } catch (err) {
    console.error("Error inicializando semillas PostgreSQL:", err);
  }
}

// === Lecturas ===

export async function getAllCompanions(): Promise<Companion[]> {
  const rows = await db.select().from(companions);
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    age: c.age,
    height: c.height,
    city: c.city,
    tag: c.tag,
    hourly: c.hourly,
    image: c.image,
    available: c.available,
    languages: (c.languages as string[]) || [],
    bio: c.bio,
  }));
}

export async function getAllBookings(): Promise<AdminBooking[]> {
  const rows = await db.select().from(bookings);
  return rows
    .map((b) => ({
      id: b.id,
      clientRef: b.clientRef,
      companionId: b.companionId,
      when: b.when,
      duration: b.duration as Duration,
      status: b.status as BookingStatus,
    }))
    .sort((a, b) => b.when.localeCompare(a.when));
}

export async function getUserByUsername(
  username: string,
): Promise<UserRecord | null> {
  const trimmed = username.trim().toLowerCase();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.username, trimmed))
    .limit(1);

  if (rows.length === 0) return null;
  const row = rows[0];
  const user: User = {
    id: row.id,
    username: row.username,
    password: "",
    role: row.role as "admin" | "companion",
    companionId: row.companionId ?? undefined,
  };
  return { user, passwordHash: row.passwordHash };
}

export async function getUserById(id: string): Promise<UserRecord | null> {
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (rows.length === 0) return null;
  const row = rows[0];
  const user: User = {
    id: row.id,
    username: row.username,
    password: "",
    role: row.role as "admin" | "companion",
    companionId: row.companionId ?? undefined,
  };
  return { user, passwordHash: row.passwordHash };
}

export async function getCompanion(id: string): Promise<Companion | null> {
  const rows = await db
    .select()
    .from(companions)
    .where(eq(companions.id, id))
    .limit(1);

  if (rows.length === 0) return null;
  const c = rows[0];
  return {
    id: c.id,
    name: c.name,
    age: c.age,
    height: c.height,
    city: c.city,
    tag: c.tag,
    hourly: c.hourly,
    image: c.image,
    available: c.available,
    languages: (c.languages as string[]) || [],
    bio: c.bio,
  };
}

// === Mutaciones sobre acompañantes ===

export async function setCompanionAvailable(
  id: string,
  available: boolean,
): Promise<boolean> {
  const updated = await db
    .update(companions)
    .set({ available })
    .where(eq(companions.id, id))
    .returning({ id: companions.id });

  return updated.length > 0;
}

export async function addCompanionRecord(args: {
  username: string;
  password: string;
}): Promise<{ user: User; companion: Companion }> {
  const trimmed = args.username.trim().toLowerCase();
  const existingUser = await getUserByUsername(trimmed);
  if (existingUser) {
    throw new Error("Ese usuario ya existe.");
  }

  const id = `${trimmed}-${Math.random().toString(36).slice(2, 8)}`;
  const passwordHash = await hashPassword(args.password);

  const user: User = {
    id,
    username: trimmed,
    password: "",
    role: "companion",
    companionId: id,
  };

  const companion: Companion = {
    id,
    name: trimmed.charAt(0).toUpperCase() + trimmed.slice(1),
    age: 22,
    height: "1.70m",
    city: "Madrid",
    tag: "Nueva",
    hourly: 400,
    image: "",
    available: true,
    languages: ["Español"],
    bio: "Perfil recién creado. Edita tu descripción en el portal de perfil.",
  };

  await db.insert(companions).values({
    id: companion.id,
    name: companion.name,
    age: companion.age,
    height: companion.height,
    city: companion.city,
    tag: companion.tag,
    hourly: companion.hourly,
    image: companion.image,
    available: companion.available,
    languages: companion.languages,
    bio: companion.bio,
  });

  await db.insert(users).values({
    id: user.id,
    username: user.username,
    passwordHash,
    role: user.role,
    companionId: user.companionId,
  });

  return { user, companion };
}

export async function removeCompanionRecord(id: string): Promise<{
  companionRemoved: boolean;
  userRemoved: boolean;
  removedUsername: string | null;
}> {
  const userRec = await getUserById(id);
  const removedUsername = userRec?.user.username ?? null;

  const deletedCompanions = await db
    .delete(companions)
    .where(eq(companions.id, id))
    .returning({ id: companions.id });

  const deletedUsers = await db
    .delete(users)
    .where(eq(users.id, id))
    .returning({ id: users.id });

  return {
    companionRemoved: deletedCompanions.length > 0,
    userRemoved: deletedUsers.length > 0,
    removedUsername,
  };
}

// === Mutaciones sobre reservas ===

export async function createBooking(args: {
  companionId: string;
  clientRef: string;
  when: string;
  duration: Duration;
  status: BookingStatus;
}): Promise<{ booking: AdminBooking; companionBecameUnavailable: boolean }> {
  const id = `B-${Math.floor(Math.random() * 9000 + 1000)}`;
  const booking: AdminBooking = { id, ...args };

  await db.insert(bookings).values({
    id: booking.id,
    clientRef: booking.clientRef,
    companionId: booking.companionId,
    when: booking.when,
    duration: booking.duration,
    status: booking.status,
  });

  let companionBecameUnavailable = false;
  const companion = await getCompanion(args.companionId);
  if (companion && companion.available && args.status === "confirmed") {
    await db
      .update(companions)
      .set({ available: false })
      .where(eq(companions.id, args.companionId));
    companionBecameUnavailable = true;
  }

  return { booking, companionBecameUnavailable };
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
): Promise<{
  updatedBooking: AdminBooking;
  companionFreed: boolean;
  companionClaimed: boolean;
}> {
  const existingRows = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, id))
    .limit(1);

  if (existingRows.length === 0) throw new Error("Reserva no encontrada.");
  const prev = existingRows[0];

  const updatedRows = await db
    .update(bookings)
    .set({ status })
    .where(eq(bookings.id, id))
    .returning();

  const updatedBooking: AdminBooking = {
    id: updatedRows[0].id,
    clientRef: updatedRows[0].clientRef,
    companionId: updatedRows[0].companionId,
    when: updatedRows[0].when,
    duration: updatedRows[0].duration as Duration,
    status: updatedRows[0].status as BookingStatus,
  };

  let companionFreed = false;
  let companionClaimed = false;
  const companion = await getCompanion(prev.companionId);

  if (companion) {
    if (
      (status === "completed" || status === "cancelled") &&
      !companion.available
    ) {
      await db
        .update(companions)
        .set({ available: true })
        .where(eq(companions.id, prev.companionId));
      companionFreed = true;
    } else if (status === "confirmed" && companion.available) {
      await db
        .update(companions)
        .set({ available: false })
        .where(eq(companions.id, prev.companionId));
      companionClaimed = true;
    }
  }

  return {
    updatedBooking,
    companionFreed,
    companionClaimed,
  };
}
