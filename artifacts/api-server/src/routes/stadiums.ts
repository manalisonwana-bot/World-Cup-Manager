import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, stadiumsTable } from "@workspace/db";
import {
  CreateStadiumBody,
  CreateStadiumResponse,
  GetStadiumParams,
  GetStadiumResponse,
  UpdateStadiumParams,
  UpdateStadiumBody,
  UpdateStadiumResponse,
  DeleteStadiumParams,
  ListStadiumsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stadiums", async (_req, res): Promise<void> => {
  const stadiums = await db.select().from(stadiumsTable).orderBy(stadiumsTable.name);
  res.json(ListStadiumsResponse.parse(stadiums));
});

router.post("/stadiums", async (req, res): Promise<void> => {
  const parsed = CreateStadiumBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [stadium] = await db.insert(stadiumsTable).values(parsed.data).returning();
  res.status(201).json(CreateStadiumResponse.parse(stadium));
});

router.get("/stadiums/:id", async (req, res): Promise<void> => {
  const params = GetStadiumParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [stadium] = await db.select().from(stadiumsTable).where(eq(stadiumsTable.id, params.data.id));
  if (!stadium) {
    res.status(404).json({ error: "Stadium not found" });
    return;
  }
  res.json(GetStadiumResponse.parse(stadium));
});

router.patch("/stadiums/:id", async (req, res): Promise<void> => {
  const params = UpdateStadiumParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStadiumBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [stadium] = await db.update(stadiumsTable).set(parsed.data).where(eq(stadiumsTable.id, params.data.id)).returning();
  if (!stadium) {
    res.status(404).json({ error: "Stadium not found" });
    return;
  }
  res.json(UpdateStadiumResponse.parse(stadium));
});

router.delete("/stadiums/:id", async (req, res): Promise<void> => {
  const params = DeleteStadiumParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [stadium] = await db.delete(stadiumsTable).where(eq(stadiumsTable.id, params.data.id)).returning();
  if (!stadium) {
    res.status(404).json({ error: "Stadium not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
