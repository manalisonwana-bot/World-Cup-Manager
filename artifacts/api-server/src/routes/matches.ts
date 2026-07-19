import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, matchesTable, teamsTable, stadiumsTable } from "@workspace/db";
import {
  CreateMatchBody,
  CreateMatchResponse,
  GetMatchParams,
  GetMatchResponse,
  UpdateMatchParams,
  UpdateMatchBody,
  UpdateMatchResponse,
  DeleteMatchParams,
  ListMatchesQueryParams,
  ListMatchesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getMatchWithRelations(id: number) {
  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, id));
  if (!match) return null;
  const [homeTeam] = await db.select().from(teamsTable).where(eq(teamsTable.id, match.homeTeamId));
  const [awayTeam] = await db.select().from(teamsTable).where(eq(teamsTable.id, match.awayTeamId));
  const [stadium] = await db.select().from(stadiumsTable).where(eq(stadiumsTable.id, match.stadiumId));
  return { ...match, homeTeam: homeTeam ?? null, awayTeam: awayTeam ?? null, stadium: stadium ?? null };
}

router.get("/matches", async (req, res): Promise<void> => {
  const query = ListMatchesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.status) conditions.push(eq(matchesTable.status, query.data.status));
  if (query.data.stage) conditions.push(eq(matchesTable.stage, query.data.stage));

  const matches = conditions.length > 0
    ? await db.select().from(matchesTable).where(and(...conditions)).orderBy(matchesTable.kickoffTime)
    : await db.select().from(matchesTable).orderBy(matchesTable.kickoffTime);

  const withRelations = await Promise.all(matches.map(async (match) => {
    const [homeTeam] = await db.select().from(teamsTable).where(eq(teamsTable.id, match.homeTeamId));
    const [awayTeam] = await db.select().from(teamsTable).where(eq(teamsTable.id, match.awayTeamId));
    const [stadium] = await db.select().from(stadiumsTable).where(eq(stadiumsTable.id, match.stadiumId));
    return { ...match, homeTeam: homeTeam ?? null, awayTeam: awayTeam ?? null, stadium: stadium ?? null };
  }));

  res.json(ListMatchesResponse.parse(withRelations));
});

router.post("/matches", async (req, res): Promise<void> => {
  const parsed = CreateMatchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [match] = await db.insert(matchesTable).values({
    ...parsed.data,
    kickoffTime: new Date(parsed.data.kickoffTime),
  }).returning();
  const full = await getMatchWithRelations(match.id);
  res.status(201).json(CreateMatchResponse.parse(full));
});

router.get("/matches/:id", async (req, res): Promise<void> => {
  const params = GetMatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const match = await getMatchWithRelations(params.data.id);
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }
  res.json(GetMatchResponse.parse(match));
});

router.patch("/matches/:id", async (req, res): Promise<void> => {
  const params = UpdateMatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMatchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.kickoffTime) {
    updateData.kickoffTime = new Date(parsed.data.kickoffTime);
  }
  const [updated] = await db.update(matchesTable).set(updateData).where(eq(matchesTable.id, params.data.id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Match not found" });
    return;
  }
  const full = await getMatchWithRelations(updated.id);
  res.json(UpdateMatchResponse.parse(full));
});

router.delete("/matches/:id", async (req, res): Promise<void> => {
  const params = DeleteMatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [match] = await db.delete(matchesTable).where(eq(matchesTable.id, params.data.id)).returning();
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
