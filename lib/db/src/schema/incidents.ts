import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { stadiumsTable } from "./stadiums";
import { matchesTable } from "./matches";
import { gatesTable } from "./gates";

export const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  stadiumId: integer("stadium_id").notNull().references(() => stadiumsTable.id),
  matchId: integer("match_id").references(() => matchesTable.id),
  gateId: integer("gate_id").references(() => gatesTable.id),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("open"),
  reportedAt: timestamp("reported_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertIncidentSchema = createInsertSchema(incidentsTable).omit({ id: true, reportedAt: true });
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidentsTable.$inferSelect;
