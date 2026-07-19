import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, incidentsTable } from "@workspace/db";
import {
  CreateIncidentBody,
  CreateIncidentResponse,
  GetIncidentParams,
  GetIncidentResponse,
  UpdateIncidentParams,
  UpdateIncidentBody,
  UpdateIncidentResponse,
  ListIncidentsQueryParams,
  ListIncidentsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/incidents", async (req, res): Promise<void> => {
  const query = ListIncidentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.severity) conditions.push(eq(incidentsTable.severity, query.data.severity));
  if (query.data.status) conditions.push(eq(incidentsTable.status, query.data.status));

  const incidents = conditions.length > 0
    ? await db.select().from(incidentsTable).where(and(...conditions)).orderBy(incidentsTable.reportedAt)
    : await db.select().from(incidentsTable).orderBy(incidentsTable.reportedAt);

  res.json(ListIncidentsResponse.parse(incidents));
});

router.post("/incidents", async (req, res): Promise<void> => {
  const parsed = CreateIncidentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [incident] = await db.insert(incidentsTable).values(parsed.data).returning();
  res.status(201).json(CreateIncidentResponse.parse(incident));
});

router.get("/incidents/:id", async (req, res): Promise<void> => {
  const params = GetIncidentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [incident] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, params.data.id));
  if (!incident) {
    res.status(404).json({ error: "Incident not found" });
    return;
  }
  res.json(GetIncidentResponse.parse(incident));
});

router.patch("/incidents/:id", async (req, res): Promise<void> => {
  const params = UpdateIncidentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateIncidentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.resolvedAt) {
    updateData.resolvedAt = new Date(parsed.data.resolvedAt);
  }
  if (parsed.data.status === "resolved" && !parsed.data.resolvedAt) {
    updateData.resolvedAt = new Date();
  }
  const [incident] = await db.update(incidentsTable).set(updateData).where(eq(incidentsTable.id, params.data.id)).returning();
  if (!incident) {
    res.status(404).json({ error: "Incident not found" });
    return;
  }
  res.json(UpdateIncidentResponse.parse(incident));
});

export default router;
