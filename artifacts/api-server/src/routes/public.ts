import { Router } from "express";
import { db } from "@workspace/db";
import { surveysTable, questionsTable, responsesTable, activityLogTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/public/surveys/:id", async (req, res) => {
  try {
    const surveys = await db.select().from(surveysTable).where(
      and(eq(surveysTable.id, req.params.id), eq(surveysTable.status, "published"))
    ).limit(1);

    if (!surveys.length) {
      res.status(404).json({ error: "Enquete non trouvee ou non publiee" });
      return;
    }

    const questions = await db.select().from(questionsTable).where(
      eq(questionsTable.surveyId, req.params.id)
    ).orderBy(questionsTable.position);

    const survey = surveys[0];
    res.json({
      id: survey.id,
      title: survey.title,
      description: survey.description,
      status: survey.status,
      organizationId: survey.organizationId,
      questions: questions.map(q => ({
        id: q.id,
        title: q.title,
        description: q.description,
        type: q.type,
        required: q.required,
        options: q.options,
        orderIndex: q.orderIndex,
      })),
      questionCount: questions.length,
    });
  } catch (err) {
    req.log.error({ err }, "public getSurvey error");
    res.status(500).json({ error: "Erreur interne" });
  }
});

router.post("/public/surveys/:id/responses", async (req, res) => {
  try {
    const { answers, geolocation, deviceInfo, duration, offlineId, respondentName } = req.body;
    if (!answers) { res.status(400).json({ error: "answers required" }); return; }

    const surveys = await db.select().from(surveysTable).where(
      and(eq(surveysTable.id, req.params.id), eq(surveysTable.status, "published"))
    ).limit(1);
    if (!surveys.length) { res.status(404).json({ error: "Enquete non trouvee" }); return; }

    if (offlineId) {
      const existing = await db.select().from(responsesTable).where(eq(responsesTable.offlineId, offlineId)).limit(1);
      if (existing.length > 0) { res.status(201).json(existing[0]); return; }
    }

    const meta = {
      ...(typeof deviceInfo === "object" ? deviceInfo : {}),
      respondentName: respondentName ?? "Anonyme",
      publicSubmission: true,
    };

    const response = await db.insert(responsesTable).values({
      surveyId: req.params.id,
      organizationId: surveys[0].organizationId!,
      respondentId: null,
      answers,
      geolocation: geolocation ?? null,
      deviceInfo: meta,
      duration: duration ?? null,
      offlineId: offlineId ?? null,
    }).returning();

    await db.insert(activityLogTable).values({
      organizationId: surveys[0].organizationId!,
      type: "response_submitted",
      message: `Réponse publique soumise pour "${surveys[0].title}"`,
      userId: null,
      surveyId: req.params.id,
      surveyTitle: surveys[0].title,
    });

    res.status(201).json(response[0]);
  } catch (err) {
    req.log.error({ err }, "public submitResponse error");
    res.status(500).json({ error: "Erreur interne" });
  }
});

export default router;
