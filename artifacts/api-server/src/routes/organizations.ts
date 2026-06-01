import { Router } from "express";
import { db } from "@workspace/db";
import { organizationsTable, usersTable, surveysTable, responsesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

const PLANS = [
  { id: "trial", name: "Essai", priceFcfa: 0, maxUsers: 1, maxProjects: 1, maxResponses: 100, features: ["1 projet", "100 réponses", "Accès PWA offline", "Support email"] },
  { id: "pro", name: "Pro", priceFcfa: 49000, maxUsers: 5, maxProjects: 20, maxResponses: 5000, features: ["20 projets", "5 000 réponses", "5 utilisateurs", "Export CSV/Excel", "Géolocalisation", "Support prioritaire"] },
  { id: "business", name: "Business", priceFcfa: 149000, maxUsers: 25, maxProjects: 100, maxResponses: 50000, features: ["100 projets", "50 000 réponses", "25 utilisateurs", "Hiérarchie complète", "Tableau de bord avancé", "Export PDF", "API access", "Support dédié"] },
  { id: "enterprise", name: "Enterprise", priceFcfa: -1, maxUsers: 9999, maxProjects: 9999, maxResponses: 9999999, features: ["Illimité", "Intégration personnalisée", "SLA garanti", "Manager dédié", "Formation équipe", "Déploiement on-premise"] },
];

router.get("/plans", async (_req, res) => {
  res.json(PLANS);
});

async function getOrgWithCounts(orgId: string) {
  const orgs = await db.select().from(organizationsTable).where(eq(organizationsTable.id, orgId)).limit(1);
  if (!orgs.length) return null;
  const org = orgs[0];
  const [usersResult] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.organizationId, orgId));
  const [surveysResult] = await db.select({ count: count() }).from(surveysTable).where(eq(surveysTable.organizationId, orgId));
  const [responsesResult] = await db.select({ count: count() }).from(responsesTable).where(eq(responsesTable.organizationId, orgId));
  return { ...org, currentUsers: Number(usersResult.count), currentProjects: Number(surveysResult.count), currentResponses: Number(responsesResult.count) };
}

router.get("/organizations", requireAuth, async (req, res) => {
  try {
    if (req.user!.role !== "SUPER_ADMIN") {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    const orgs = await db.select().from(organizationsTable);
    res.json(orgs.map(o => ({ ...o, currentUsers: 0, currentProjects: 0, currentResponses: 0 })));
  } catch (err) {
    req.log.error({ err }, "listOrganizations error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/organizations", requireAuth, async (req, res) => {
  try {
    const { name } = req.body;
    const org = await db.insert(organizationsTable).values({ name }).returning();
    res.status(201).json({ ...org[0], currentUsers: 0, currentProjects: 0, currentResponses: 0 });
  } catch (err) {
    req.log.error({ err }, "createOrganization error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/organizations/:id", requireAuth, async (req, res) => {
  try {
    const org = await getOrgWithCounts(req.params.id);
    if (!org) { res.status(404).json({ error: "Not found" }); return; }
    res.json(org);
  } catch (err) {
    req.log.error({ err }, "getOrganization error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/organizations/:id", requireAuth, async (req, res) => {
  try {
    const { name, logoUrl, themeColor } = req.body;
    const updated = await db.update(organizationsTable).set({ ...(name && { name }), ...(logoUrl && { logoUrl }), ...(themeColor && { themeColor }) }).where(eq(organizationsTable.id, req.params.id)).returning();
    if (!updated.length) { res.status(404).json({ error: "Not found" }); return; }
    const org = await getOrgWithCounts(req.params.id);
    res.json(org);
  } catch (err) {
    req.log.error({ err }, "updateOrganization error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/organizations/:id/upgrade", requireAuth, async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS.find(p => p.id === planId);
    if (!plan) { res.status(400).json({ error: "Invalid plan" }); return; }
    const updated = await db.update(organizationsTable).set({
      subscriptionTier: planId as "trial" | "pro" | "business" | "enterprise",
      maxUsers: plan.maxUsers,
      maxProjects: plan.maxProjects,
      maxResponses: plan.maxResponses,
    }).where(eq(organizationsTable.id, req.params.id)).returning();
    if (!updated.length) { res.status(404).json({ error: "Not found" }); return; }
    const org = await getOrgWithCounts(req.params.id);
    res.json(org);
  } catch (err) {
    req.log.error({ err }, "upgradePlan error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
