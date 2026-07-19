import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const stadiumsTable = pgTable("stadiums", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  capacity: integer("capacity").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertStadiumSchema = createInsertSchema(stadiumsTable).omit({ id: true, createdAt: true });
export type InsertStadium = z.infer<typeof insertStadiumSchema>;
export type Stadium = typeof stadiumsTable.$inferSelect;
