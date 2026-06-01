import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, organizationsTable, surveysTable, responsesTable } from "@workspace/db";
import { eq, count, desc, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

function requireSuperAdmin(req: any, res: any, next: any) {
  requireAuth(req, res, () => {
    if (req.user?.role !== "SUPER_ADMIN") {
      res.status(403).json({ error: "Super admin access required" });
      return;
    }
    next();
  });
}

router.get("/admin/stats", requireSuperAdmin, async (req, res) => {
  try {
    const [totalUsers] = await db.select({ count: count() }).from(usersTable);
    const [totalOrgs] = await db.select({ count: count() }).from(organizationsTable);
    const [totalSurveys] = await db.select({ count: count() }).from(surveysTable);
    const [totalResponses] = await db.select({ count: count() }).from(responsesTable);

    const tierCounts = await db
      .select({ tier: organizationsTable.subscriptionTier, count: count() })
      .from(organizationsTable)
      .groupBy(organizationsTable.subscriptionTier);

    const recentOrgs = await db
      .select()
      .from(organizationsTable)
      .orderBy(desc(organizationsTable.createdAt))
      .limit(5);

    res.json({
      totalUsers: totalUsers.count,
      totalOrgs: totalOrgs.count,
      totalSurveys: totalSurveys.count,
      totalResponses: totalResponses.count,
      tierDistribution: tierCounts,
      recentOrgs,
    });
  } catch (err) {
    req.log.error({ err }, "admin stats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/organizations", requireSuperAdmin, async (req, res) => {
  try {
    const orgs = await db
      .select({
        id: organizationsTable.id,
        name: organizationsTable.name,
        ownerId: organizationsTable.ownerId,
        subscriptionTier: organizationsTable.subscriptionTier,
        maxUsers: organizationsTable.maxUsers,
        maxProjects: organizationsTable.maxProjects,
        maxResponses: organizationsTable.maxResponses,
        trialEndsAt: organizationsTable.trialEndsAt,
        createdAt: organizationsTable.createdAt,
      })
      .from(organizationsTable)
      .orderBy(desc(organizationsTable.createdAt));

    const orgsWithCounts = await Promise.all(
      orgs.map(async (org) => {
        const [userCount] = await db
          .select({ count: count() })
          .from(usersTable)
          .where(eq(usersTable.organizationId, org.id));
        const [surveyCount] = await db
          .select({ count: count() })
          .from(surveysTable)
          .where(eq(surveysTable.organizationId, org.id));
        return { ...org, userCount: userCount.count, surveyCount: surveyCount.count };
      })
    );

    res.json(orgsWithCounts);
  } catch (err) {
    req.log.error({ err }, "admin list orgs error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/users", requireSuperAdmin, async (req, res) => {
  try {
    const users = await db
      .select({
        id: usersTable.id,
        email: usersTable.email,
        fullName: usersTable.fullName,
        role: usersTable.role,
        organizationId: usersTable.organizationId,
        permissions: usersTable.permissions,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .orderBy(desc(usersTable.createdAt));

    const orgMap: Record<string, string> = {};
    const allOrgs = await db.select({ id: organizationsTable.id, name: organizationsTable.name }).from(organizationsTable);
    for (const o of allOrgs) orgMap[o.id] = o.name;

    const enriched = users.map(u => ({
      ...u,
      organizationName: u.organizationId ? orgMap[u.organizationId] ?? null : null,
    }));

    res.json(enriched);
  } catch (err) {
    req.log.error({ err }, "admin list users error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/users/:id", requireSuperAdmin, async (req, res) => {
  try {
    const { isActive, role } = req.body;
    const updated = await db
      .update(usersTable)
      .set({ ...(isActive !== undefined && { isActive }), ...(role && { role }) })
      .where(eq(usersTable.id, req.params.id))
      .returning();
    if (!updated.length) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ id: updated[0].id, email: updated[0].email, fullName: updated[0].fullName, role: updated[0].role, isActive: updated[0].isActive });
  } catch (err) {
    req.log.error({ err }, "admin update user error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/organizations/:id", requireSuperAdmin, async (req, res) => {
  try {
    const { subscriptionTier, maxUsers, maxProjects, maxResponses } = req.body;
    const updated = await db
      .update(organizationsTable)
      .set({
        ...(subscriptionTier && { subscriptionTier }),
        ...(maxUsers !== undefined && { maxUsers }),
        ...(maxProjects !== undefined && { maxProjects }),
        ...(maxResponses !== undefined && { maxResponses }),
      })
      .where(eq(organizationsTable.id, req.params.id))
      .returning();
    if (!updated.length) { res.status(404).json({ error: "Organization not found" }); return; }
    res.json(updated[0]);
  } catch (err) {
    req.log.error({ err }, "admin update org error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/organizations/:id", requireSuperAdmin, async (req, res) => {
  try {
    await db.update(usersTable).set({ isActive: false }).where(eq(usersTable.organizationId, req.params.id));
    await db.delete(organizationsTable).where(eq(organizationsTable.id, req.params.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "admin delete org error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
