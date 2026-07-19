import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, crowdRecordsTable, stadiumsTable } from "@workspace/db";
import {
  CreateCrowdRecordBody,
  CreateCrowdRecordResponse,
  ListCrowdRecordsQueryParams,
  ListCrowdRecordsResponse,
  GetLiveCrowdResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/crowd", async (req, res): Promise<void> => {
  const query = ListCrowdRecordsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let records;
  if (query.data.stadiumId && query.data.matchId) {
    records = await db.select().from(crowdRecordsTable)
      .where(eq(crowdRecordsTable.stadiumId, query.data.stadiumId))
      .orderBy(desc(crowdRecordsTable.recordedAt))
      .limit(100);
  } else if (query.data.stadiumId) {
    records = await db.select().from(crowdRecordsTable)
      .where(eq(crowdRecordsTable.stadiumId, query.data.stadiumId))
      .orderBy(desc(crowdRecordsTable.recordedAt))
      .limit(100);
  } else if (query.data.matchId) {
    records = await db.select().from(crowdRecordsTable)
      .where(eq(crowdRecordsTable.matchId, query.data.matchId))
      .orderBy(desc(crowdRecordsTable.recordedAt))
      .limit(100);
  } else {
    records = await db.select().from(crowdRecordsTable)
      .orderBy(desc(crowdRecordsTable.recordedAt))
      .limit(200);
  }

  res.json(ListCrowdRecordsResponse.parse(records));
});

router.post("/crowd", async (req, res): Promise<void> => {
  const parsed = CreateCrowdRecordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [record] = await db.insert(crowdRecordsTable).values(parsed.data).returning();
  res.status(201).json(CreateCrowdRecordResponse.parse(record));
});

router.get("/crowd/live", async (_req, res): Promise<void> => {
  // Get all stadiums
  const stadiums = await db.select().from(stadiumsTable).orderBy(stadiumsTable.name);

  // For each stadium, get the latest crowd record
  const liveStats = await Promise.all(stadiums.map(async (stadium) => {
    const [latest] = await db.select().from(crowdRecordsTable)
      .where(eq(crowdRecordsTable.stadiumId, stadium.id))
      .orderBy(desc(crowdRecordsTable.recordedAt))
      .limit(1);

    const currentCount = latest?.count ?? 0;
    const occupancyPct = stadium.capacity > 0 ? Math.round((currentCount / stadium.capacity) * 100 * 10) / 10 : 0;

    return {
      stadiumId: stadium.id,
      stadiumName: stadium.name,
      capacity: stadium.capacity,
      currentCount,
      occupancyPct,
      lastUpdated: latest?.recordedAt ?? new Date(),
    };
  }));

  res.json(GetLiveCrowdResponse.parse(liveStats));
});

export default router;
