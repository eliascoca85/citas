import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "companion", "client"] }).notNull(),
  companionId: text("companion_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const companions = pgTable("companions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  height: text("height").notNull(),
  city: text("city").notNull(),
  tag: text("tag").notNull(),
  hourly: integer("hourly").notNull(),
  image: text("image").notNull(),
  available: boolean("available").notNull().default(true),
  languages: jsonb("languages").$type<string[]>().notNull(),
  bio: text("bio").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: text("id").primaryKey(),
  clientRef: text("client_ref").notNull(),
  companionId: text("companion_id")
    .notNull()
    .references(() => companions.id, { onDelete: "cascade" }),
  when: text("when").notNull(),
  duration: text("duration", { enum: ["1h", "2h", "velada", "noche"] }).notNull(),
  status: text("status", {
    enum: ["pending", "confirmed", "cancelled", "completed"],
  }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type UserSelect = typeof users.$inferSelect;
export type UserInsert = typeof users.$inferInsert;

export type CompanionSelect = typeof companions.$inferSelect;
export type CompanionInsert = typeof companions.$inferInsert;

export type BookingSelect = typeof bookings.$inferSelect;
export type BookingInsert = typeof bookings.$inferInsert;
