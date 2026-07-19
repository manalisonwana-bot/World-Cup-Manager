import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, gatesTable } from "@workspace/db";
import {
  CreateGateBody,
  CreateGateResponse,
  GetGateParams,
  GetGateResponse,
  UpdateGateParams,
  UpdateGateBody,
  UpdateGateResponse,
  DeleteGateParams,
  ListGatesQueryParams,
  ListGatesResponse,
  ToggleGateStatusParams,
  ToggleGateStatusResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/gates", async (req, res): Promise<void> => {
  const query = ListGatesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const gates = query.data.stadiumId
    ? await db.select().from(gatesTable).where(eq(gatesTable.stadiumId, query.data.stadiumId)).orderBy(gatesTable.name)
    : await db.select().from(gatesTable).orderBy(gatesTable.name);

  res.json(ListGatesResponse.parse(gates));
});

router.post("/gates", async (req, res): Promise<void> => {
  const parsed = CreateGateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [gate] = await db.insert(gatesTable).values(parsed.data).returning();
  res.status(201).json(CreateGateResponse.parse(gate));
});

router.get("/gates/:id", async (req, res): Promise<void> => {
  const params = GetGateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [gate] = await db.select().from(gatesTable).where(eq(gatesTable.id, params.data.id));
  if (!gate) {
    res.status(404).json({ error: "Gate not found" });
    return;
  }
  res.json(GetGateResponse.parse(gate));
});

router.patch("/gates/:id", async (req, res): Promise<void> => {
  const params = UpdateGateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateGateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [gate] = await db.update(gatesTable).set(parsed.data).where(eq(gatesTable.id, params.data.id)).returning();
  if (!gate) {
    res.status(404).json({ error: "Gate not found" });
    return;
  }
  res.json(UpdateGateResponse.parse(gate));
});

router.delete("/gates/:id", async (req, res): Promise<void> => {
  const params = DeleteGateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [gate] = await db.delete(gatesTable).where(eq(gatesTable.id, params.data.id)).returning();
  if (!gate) {
    res.status(404).json({ error: "Gate not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/gates/:id/toggle", async (req, res): Promise<void> => {
  const params = ToggleGateStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [current] = await db.select().from(gatesTable).where(eq(gatesTable.id, params.data.id));
  if (!current) {
    res.status(404).json({ error: "Gate not found" });
    return;
  }
  const newStatus = current.status === "open" ? "closed" : "open";
  const [gate] = await db.update(gatesTable).set({ status: newStatus }).where(eq(gatesTable.id, params.data.id)).returning();
  res.json(ToggleGateStatusResponse.parse(gate));
});

export default router;
