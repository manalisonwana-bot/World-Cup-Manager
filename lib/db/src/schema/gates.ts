import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { stadiumsTable } from "./stadiums";

export const gatesTable = pgTable("gates", {
  id: serial("id").primaryKey(),
  stadiumId: integer("stadium_id").notNull().references(() => stadiumsTable.id),
  name: text("name").notNull(),
  status: text("status").notNull().default("closed"),
  entryCount: integer("entry_count").notNull().default(0),
  capacity: integer("capacity").notNull(),
  gateType: text("gate_type").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertGateSchema = createInsertSchema(gatesTable).omit({ id: true, createdAt: true });
export type InsertGate = z.infer<typeof insertGateSchema>;
export type Gate = typeof gatesTable.$inferSelect;
