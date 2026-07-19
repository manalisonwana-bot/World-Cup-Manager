import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { stadiumsTable } from "./stadiums";
import { matchesTable } from "./matches";

export const crowdRecordsTable = pgTable("crowd_records", {
  id: serial("id").primaryKey(),
  stadiumId: integer("stadium_id").notNull().references(() => stadiumsTable.id),
  matchId: integer("match_id").references(() => matchesTable.id),
  count: integer("count").notNull(),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const insertCrowdRecordSchema = createInsertSchema(crowdRecordsTable).omit({ id: true, recordedAt: true });
export type InsertCrowdRecord = z.infer<typeof insertCrowdRecordSchema>;
export type CrowdRecord = typeof crowdRecordsTable.$inferSelect;
