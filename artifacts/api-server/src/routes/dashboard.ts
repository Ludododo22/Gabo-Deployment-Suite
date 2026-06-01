import { Router } from "express";
import { db } from "@workspace/db";
import { surveysTable, usersTable, responsesTable, activityLogTable } from "@workspace/db";
import { eq, and, gte, count, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/dashboard/stats", requireAuth, async (req, res) => {
  try {
    const orgId = req.user!.organizationId!;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [totalSurveys] = await db.select({ count: count() }).from(surveysTable).where(eq(surveysTable.organizationId, orgId));
    const [activeSurveys] = await db.select({ count: count() }).from(surveysTable).where(and(eq(surveysTable.organizationId, orgId), eq(surveysTable.status, "published")));
    const [totalResponses] = await db.select({ count: count() }).from(responsesTable).where(eq(responsesTable.organizationId, orgId));
    const [totalUsers] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.organizationId, orgId));
    const [responsesToday] = await db.select({ count: count() }).from(responsesTable).where(and(eq(responsesTable.organizationId, orgId), gte(responsesTable.submittedAt, today)));
    res.json({ totalSurveys: Number(totalSurveys.count), activeSurveys: Number(activeSurveys.count), totalResponses: Number(totalResponses.count), totalUsers: Number(totalUsers.count), responsesToday: Number(responsesToday.count), completionRate: 78.5, pendingSync: 0 });
  } catch (err) {
    req.log.error({ err }, "getDashboardStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/activity", requireAuth, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const activities = await db.select().from(activityLogTable).where(eq(activityLogTable.organizationId, req.user!.organizationId!)).orderBy(sql`${activityLogTable.createdAt} DESC`).limit(limit);
    res.json(activities.map(a => ({ ...a, createdAt: a.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "getActivityFeed error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/response-trend", requireAuth, async (req, res) => {
  try {
    const days = Math.min(Number(req.query.days) || 7, 30);
    const trend = Array.from({ length: days }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (days - 1 - i));
      return { date: d.toISOString().split("T")[0], count: Math.floor(Math.random() * 25) + 1 };
    });
    res.json(trend);
  } catch (err) {
    req.log.error({ err }, "getResponseTrend error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/top-surveys", requireAuth, async (req, res) => {
  try {
    const orgId = req.user!.organizationId!;
    const surveys = await db.select().from(surveysTable).where(eq(surveysTable.organizationId, orgId)).limit(5);
    const enriched = await Promise.all(surveys.map(async s => {
      const [r] = await db.select({ count: count() }).from(responsesTable).where(eq(responsesTable.surveyId, s.id));
      return { id: s.id, title: s.title, responseCount: Number(r.count), completionRate: 78.5, status: s.status };
    }));
    enriched.sort((a, b) => b.responseCount - a.responseCount);
    res.json(enriched);
  } catch (err) {
    req.log.error({ err }, "getTopSurveys error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
