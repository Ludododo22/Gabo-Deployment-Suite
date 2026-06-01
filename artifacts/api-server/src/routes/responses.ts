import { Router } from "express";
import { db } from "@workspace/db";
import { responsesTable, activityLogTable, surveysTable, questionsTable } from "@workspace/db";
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
    const surveys = await db.select().from(surveysTable).where(eq(surveysTable.id, req.params.surveyId)).limit(1);
    if (!surveys.length) { res.status(404).json({ error: "Survey not found" }); return; }

    const questions = await db.select().from(questionsTable)
      .where(eq(questionsTable.surveyId, req.params.surveyId))
      .orderBy(questionsTable.position);

    const responses = await db.select().from(responsesTable)
      .where(and(eq(responsesTable.surveyId, req.params.surveyId), eq(responsesTable.organizationId, req.user!.organizationId!)))
      .orderBy(responsesTable.submittedAt);

    const escapeCSV = (v: unknown): string => {
      if (v === null || v === undefined) return "";
      const str = Array.isArray(v) ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v);
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      "ID Reponse",
      "Date soumission",
      "Duree (s)",
      "Latitude",
      "Longitude",
      ...questions.map(q => escapeCSV(q.title)),
    ];

    const rows = responses.map(r => {
      const answers = (r.answers as Record<string, unknown>) ?? {};
      const geo = r.geolocation as Record<string, number> | null;
      return [
        escapeCSV(r.id),
        escapeCSV(r.submittedAt ? new Date(r.submittedAt).toISOString() : ""),
        escapeCSV(r.duration),
        escapeCSV(geo?.lat ?? ""),
        escapeCSV(geo?.lng ?? ""),
        ...questions.map(q => escapeCSV(answers[q.id])),
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const filename = `${surveys[0].title.replace(/[^a-z0-9]/gi, "_")}_reponses_${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Cache-Control", "no-cache");
    res.send("\uFEFF" + csv);
  } catch (err) {
    req.log.error({ err }, "exportResponses error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
