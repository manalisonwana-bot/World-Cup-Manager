import { Router, type IRouter } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, teamsTable, stadiumsTable, matchesTable, gatesTable, incidentsTable, crowdRecordsTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetRecentActivityResponse,
  GetAttendanceChartResponse,
  GetGateStatsResponse,
  GetRecentActivityQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [teamCount] = await db.select({ count: sql<number>`count(*)::int` }).from(teamsTable);
  const [stadiumCount] = await db.select({ count: sql<number>`count(*)::int` }).from(stadiumsTable);

  const matchCounts = await db.select({
    status: matchesTable.status,
    count: sql<number>`count(*)::int`,
  }).from(matchesTable).groupBy(matchesTable.status);

  const matchMap = Object.fromEntries(matchCounts.map(r => [r.status, r.count]));

  const [attendanceResult] = await db.select({
    total: sql<number>`coalesce(sum(attendance), 0)::int`,
  }).from(matchesTable).where(eq(matchesTable.status, "completed"));

  const gateCounts = await db.select({
    status: gatesTable.status,
    count: sql<number>`count(*)::int`,
  }).from(gatesTable).groupBy(gatesTable.status);

  const gateMap = Object.fromEntries(gateCounts.map(r => [r.status, r.count]));

  const incidentCounts = await db.select({
    severity: incidentsTable.severity,
    status: incidentsTable.status,
    count: sql<number>`count(*)::int`,
  }).from(incidentsTable).groupBy(incidentsTable.severity, incidentsTable.status);

  const openIncidents = incidentCounts.filter(r => r.status !== "resolved").reduce((sum, r) => sum + r.count, 0);
  const criticalIncidents = incidentCounts.filter(r => r.severity === "critical" && r.status !== "resolved").reduce((sum, r) => sum + r.count, 0);

  const summary = {
    totalTeams: teamCount?.count ?? 0,
    totalStadiums: stadiumCount?.count ?? 0,
    totalMatches: Object.values(matchMap).reduce((a, b) => a + b, 0),
    scheduledMatches: matchMap["scheduled"] ?? 0,
    liveMatches: matchMap["live"] ?? 0,
    completedMatches: matchMap["completed"] ?? 0,
    totalAttendance: attendanceResult?.total ?? 0,
    openGates: gateMap["open"] ?? 0,
    openIncidents,
    criticalIncidents,
  };

  res.json(GetDashboardSummaryResponse.parse(summary));
});

router.get("/dashboard/activity", async (req, res): Promise<void> => {
  const query = GetRecentActivityQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  const limit = query.data.limit ?? 20;

  // Get recent incidents as activity items
  const recentIncidents = await db.select().from(incidentsTable)
    .orderBy(desc(incidentsTable.reportedAt))
    .limit(Math.ceil(limit / 2));

  const recentMatches = await db.select().from(matchesTable)
    .orderBy(desc(matchesTable.kickoffTime))
    .limit(Math.floor(limit / 2));

  const activities = [
    ...recentIncidents.map(i => ({
      id: `incident-${i.id}`,
      type: "incident" as const,
      message: `${i.severity.toUpperCase()} incident reported: ${i.description.substring(0, 80)}`,
      timestamp: i.reportedAt,
      severity: i.severity,
    })),
    ...recentMatches.map(m => ({
      id: `match-${m.id}`,
      type: "match" as const,
      message: `Match #${m.id} — ${m.status} (${m.stage.replace(/_/g, " ")})`,
      timestamp: m.kickoffTime,
      severity: null,
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);

  res.json(GetRecentActivityResponse.parse(activities));
});

router.get("/dashboard/attendance-chart", async (_req, res): Promise<void> => {
  const matches = await db.select({
    id: matchesTable.id,
    stage: matchesTable.stage,
    attendance: matchesTable.attendance,
    stadiumId: matchesTable.stadiumId,
  }).from(matchesTable).where(eq(matchesTable.status, "completed")).orderBy(matchesTable.kickoffTime);

  const stadiums = await db.select().from(stadiumsTable);
  const stadiumMap = Object.fromEntries(stadiums.map(s => [s.id, s]));

  const points = matches.map((m, idx) => {
    const stadium = stadiumMap[m.stadiumId];
    const capacity = stadium?.capacity ?? 0;
    const attendance = m.attendance ?? 0;
    return {
      matchLabel: `Match ${idx + 1} (${m.stage.replace(/_/g, " ")})`,
      attendance,
      capacity,
      occupancyPct: capacity > 0 ? Math.round((attendance / capacity) * 100 * 10) / 10 : 0,
    };
  });

  res.json(GetAttendanceChartResponse.parse(points));
});

router.get("/dashboard/gate-stats", async (_req, res): Promise<void> => {
  const gateCounts = await db.select({
    status: gatesTable.status,
    count: sql<number>`count(*)::int`,
  }).from(gatesTable).groupBy(gatesTable.status);

  const gateMap = Object.fromEntries(gateCounts.map(r => [r.status, r.count]));
  const total = Object.values(gateMap).reduce((a, b) => a + b, 0);

  const stats = {
    open: gateMap["open"] ?? 0,
    closed: gateMap["closed"] ?? 0,
    maintenance: gateMap["maintenance"] ?? 0,
    total,
  };

  res.json(GetGateStatsResponse.parse(stats));
});

export default router;
