import { Router } from "express";
import { db } from "@workspace/db";
import { questionsTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/surveys/:surveyId/questions", requireAuth, async (req, res) => {
  try {
    const questions = await db.select().from(questionsTable).where(eq(questionsTable.surveyId, req.params.surveyId)).orderBy(questionsTable.position);
    res.json(questions);
  } catch (err) {
    req.log.error({ err }, "listQuestions error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/surveys/:surveyId/questions", requireAuth, async (req, res) => {
  try {
    const { type, title, description, required = false, options, skipLogic } = req.body;
    if (!type || !title) { res.status(400).json({ error: "type and title required" }); return; }
    const existing = await db.select({ position: questionsTable.position }).from(questionsTable).where(eq(questionsTable.surveyId, req.params.surveyId)).orderBy(questionsTable.position);
    const position = existing.length > 0 ? Math.max(...existing.map(q => q.position)) + 1 : 0;
    const question = await db.insert(questionsTable).values({ surveyId: req.params.surveyId, type, title, description, required, position, options, skipLogic }).returning();
    res.status(201).json(question[0]);
  } catch (err) {
    req.log.error({ err }, "createQuestion error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/surveys/:surveyId/questions/:questionId", requireAuth, async (req, res) => {
  try {
    const { title, description, required, options, skipLogic } = req.body;
    const updated = await db.update(questionsTable).set({ ...(title && { title }), ...(description !== undefined && { description }), ...(required !== undefined && { required }), ...(options !== undefined && { options }), ...(skipLogic !== undefined && { skipLogic }) }).where(eq(questionsTable.id, req.params.questionId)).returning();
    if (!updated.length) { res.status(404).json({ error: "Not found" }); return; }
    res.json(updated[0]);
  } catch (err) {
    req.log.error({ err }, "updateQuestion error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/surveys/:surveyId/questions/:questionId", requireAuth, async (req, res) => {
  try {
    await db.delete(questionsTable).where(eq(questionsTable.id, req.params.questionId));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "deleteQuestion error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/surveys/:surveyId/questions/reorder", requireAuth, async (req, res) => {
  try {
    const { questionIds } = req.body as { questionIds: string[] };
    await Promise.all(questionIds.map((id, idx) => db.update(questionsTable).set({ position: idx }).where(eq(questionsTable.id, id))));
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "reorderQuestions error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
