import { Router } from "express";
import { db } from "@workspace/db";
import { responsesTable, activityLogTable, surveysTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/surveys/:surveyId/responses", requireAuth, async (req, res) => {
  try {
    const responses = await db.select().from(responsesTable).where(and(eq(responsesTable.surveyId, req.params.surveyId), eq(responsesTable.organizationId, req.user!.organizationId!))).orderBy(responsesTable.submittedAt);
    res.json({ data: responses, total: responses.length, page: 1, limit: 100 });
  } catch (err) {
    req.log.error({ err }, "listResponses error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/surveys/:surveyId/responses", requireAuth, async (req, res) => {
  try {
    const { answers, geolocation, deviceInfo, duration, offlineId } = req.body;
    if (!answers) { res.status(400).json({ error: "answers required" }); return; }

    if (offlineId) {
      const existing = await db.select().from(responsesTable).where(eq(responsesTable.offlineId, offlineId)).limit(1);
      if (existing.length > 0) { res.status(201).json(existing[0]); return; }
    }

    const surveys = await db.select().from(surveysTable).where(eq(surveysTable.id, req.params.surveyId)).limit(1);
    if (!surveys.length) { res.status(404).json({ error: "Survey not found" }); return; }

    const response = await db.insert(responsesTable).values({ surveyId: req.params.surveyId, organizationId: req.user!.organizationId!, respondentId: req.user!.id, answers, geolocation, deviceInfo, duration, offlineId: offlineId ?? null }).returning();

    await db.insert(activityLogTable).values({ organizationId: req.user!.organizationId!, type: "response_submitted", message: `Réponse soumise pour "${surveys[0].title}"`, userId: req.user!.id, surveyId: req.params.surveyId, surveyTitle: surveys[0].title });

    res.status(201).json(response[0]);
  } catch (err) {
    req.log.error({ err }, "submitResponse error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/surveys/:surveyId/responses/export", requireAuth, async (req, res) => {
  try {
    const responses = await db.select().from(responsesTable).where(and(eq(responsesTable.surveyId, req.params.surveyId), eq(responsesTable.organizationId, req.user!.organizationId!)));
    res.json({ downloadUrl: `/api/surveys/${req.params.surveyId}/responses/export`, format: "csv", rowCount: responses.length });
  } catch (err) {
    req.log.error({ err }, "exportResponses error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
