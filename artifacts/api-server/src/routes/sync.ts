import { Router } from "express";
import { db } from "@workspace/db";
import { responsesTable, surveysTable, activityLogTable } from "@workspace/db";
import { eq, and, gte, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.post("/sync/submit", requireAuth, async (req, res) => {
  try {
    const { submissions } = req.body as { submissions: any[] };
    if (!Array.isArray(submissions)) { res.status(400).json({ error: "submissions must be an array" }); return; }

    let synced = 0, failed = 0, duplicates = 0;
    const errors: string[] = [];

    for (const sub of submissions) {
      try {
        if (sub.offlineId) {
          const existing = await db.select().from(responsesTable).where(eq(responsesTable.offlineId, sub.offlineId)).limit(1);
          if (existing.length > 0) { duplicates++; continue; }
        }

        const surveys = await db.select().from(surveysTable).where(eq(surveysTable.id, sub.surveyId)).limit(1);
        if (!surveys.length) { failed++; errors.push(`Survey ${sub.surveyId} not found`); continue; }

        await db.insert(responsesTable).values({ surveyId: sub.surveyId, organizationId: req.user!.organizationId!, respondentId: req.user!.id, answers: sub.answers, geolocation: sub.geolocation ?? null, deviceInfo: sub.deviceInfo ?? null, duration: sub.duration ?? null, offlineId: sub.offlineId ?? null });
        synced++;
      } catch (e) {
        failed++;
        errors.push(String(e));
      }
    }

    if (synced > 0) {
      await db.insert(activityLogTable).values({ organizationId: req.user!.organizationId!, type: "sync_completed", message: `Synchronisation: ${synced} réponses synchronisées`, userId: req.user!.id });
    }

    res.json({ synced, failed, duplicates, errors });
  } catch (err) {
    req.log.error({ err }, "syncSubmit error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sync/stats", requireAuth, async (req, res) => {
  try {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [total] = await db.select({ count: count() }).from(responsesTable).where(eq(responsesTable.organizationId, req.user!.organizationId!));
    const [syncedLast24h] = await db.select({ count: count() }).from(responsesTable).where(and(eq(responsesTable.organizationId, req.user!.organizationId!), gte(responsesTable.submittedAt, yesterday)));
    res.json({ pending: 0, syncedLast24h: Number(syncedLast24h.count), failed: 0, total: Number(total.count) });
  } catch (err) {
    req.log.error({ err }, "getSyncStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
