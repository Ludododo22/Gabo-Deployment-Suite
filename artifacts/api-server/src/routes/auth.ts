import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, organizationsTable, PERMISSIONS } from "@workspace/db";
import { eq } from "drizzle-orm";
import { generateToken, requireAuth } from "../middlewares/auth";

const router = Router();

router.post("/auth/register", async (req, res) => {
  try {
    const { email, password, fullName, organizationName } = req.body;
    if (!email || !password || !fullName || !organizationName) {
      res.status(400).json({ error: "All fields required" });
      return;
    }
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(400).json({ error: "Email already in use" });
      return;
    }
    const org = await db.insert(organizationsTable).values({
      name: organizationName,
      subscriptionTier: "trial",
      maxUsers: 1,
      maxProjects: 1,
      maxResponses: 100,
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    }).returning();

    const passwordHash = await bcrypt.hash(password, 10);
    const ownerPermissions = PERMISSIONS.CAN_CREATE_PROJECT | PERMISSIONS.CAN_INVITE_USERS |
      PERMISSIONS.CAN_VIEW_ALL_RESPONSES | PERMISSIONS.CAN_EXPORT_DATA |
      PERMISSIONS.CAN_MANAGE_BILLING | PERMISSIONS.CAN_ASSIGN_MISSIONS;

    const user = await db.insert(usersTable).values({
      email,
      passwordHash,
      fullName,
      role: "OWNER",
      organizationId: org[0].id,
      permissions: ownerPermissions,
    }).returning();

    await db.update(organizationsTable).set({ ownerId: user[0].id }).where(eq(organizationsTable.id, org[0].id));

    const token = generateToken({ id: user[0].id, email: user[0].email, role: user[0].role, organizationId: user[0].organizationId, permissions: user[0].permissions });

    res.status(201).json({
      token,
      user: {
        id: user[0].id,
        email: user[0].email,
        fullName: user[0].fullName,
        role: user[0].role,
        organizationId: user[0].organizationId,
        permissions: user[0].permissions,
        organization: { ...org[0], currentUsers: 1, currentProjects: 0, currentResponses: 0 },
      },
    });
  } catch (err) {
    req.log.error({ err }, "register error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password required" });
      return;
    }
    const users = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (users.length === 0) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const user = users[0];
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const org = user.organizationId
      ? (await db.select().from(organizationsTable).where(eq(organizationsTable.id, user.organizationId)).limit(1))[0]
      : null;

    const token = generateToken({ id: user.id, email: user.email, role: user.role, organizationId: user.organizationId, permissions: user.permissions });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        organizationId: user.organizationId,
        permissions: user.permissions,
        organization: org ? { ...org, currentUsers: 0, currentProjects: 0, currentResponses: 0 } : null,
      },
    });
  } catch (err) {
    req.log.error({ err }, "login error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/logout", (_req, res) => {
  res.json({ ok: true });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  try {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
    if (users.length === 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const user = users[0];
    const org = user.organizationId
      ? (await db.select().from(organizationsTable).where(eq(organizationsTable.id, user.organizationId)).limit(1))[0]
      : null;

    res.json({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      organizationId: user.organizationId,
      permissions: user.permissions,
      organization: org ? { ...org, currentUsers: 0, currentProjects: 0, currentResponses: 0 } : null,
    });
  } catch (err) {
    req.log.error({ err }, "getMe error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
