import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, invitesTable, PERMISSIONS } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, generateToken } from "../middlewares/auth";
import crypto from "node:crypto";

const router = Router();

const ROLE_LEVEL: Record<string, number> = {
  SUPER_ADMIN: 0, OWNER: 1, ADMIN_AGENCE: 2, CHEF_EQUIPE: 3, ENQUETEUR: 4,
};

function buildTree(users: any[], parentId: string | null = null): any[] {
  return users
    .filter(u => u.parentUserId === parentId)
    .map(u => ({ ...u, children: buildTree(users, u.id) }));
}

router.get("/users", requireAuth, async (req, res) => {
  try {
    const { role } = req.query;
    let query = db.select({ id: usersTable.id, email: usersTable.email, fullName: usersTable.fullName, role: usersTable.role, organizationId: usersTable.organizationId, parentUserId: usersTable.parentUserId, permissions: usersTable.permissions, isActive: usersTable.isActive, createdAt: usersTable.createdAt }).from(usersTable).where(eq(usersTable.organizationId, req.user!.organizationId!));
    const results = await query;
    const filtered = role ? results.filter(u => u.role === role) : results;
    res.json(filtered);
  } catch (err) {
    req.log.error({ err }, "listUsers error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users/invite", requireAuth, async (req, res) => {
  try {
    const { email, role, permissions = 0 } = req.body;
    if (!email || !role) { res.status(400).json({ error: "email and role required" }); return; }

    const inviterLevel = ROLE_LEVEL[req.user!.role] ?? 99;
    const inviteeLevel = ROLE_LEVEL[role] ?? 99;
    if (inviteeLevel <= inviterLevel) {
      res.status(403).json({ error: "Cannot invite user of equal or higher rank" });
      return;
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invite = await db.insert(invitesTable).values({
      email,
      organizationId: req.user!.organizationId!,
      invitedBy: req.user!.id,
      role,
      permissions,
      token,
      expiresAt,
    }).returning();

    res.status(201).json({ id: invite[0].id, email, role, expiresAt: expiresAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "inviteUser error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users/accept-invite", async (req, res) => {
  try {
    const { token, password, fullName } = req.body;
    if (!token || !password || !fullName) { res.status(400).json({ error: "All fields required" }); return; }

    const invites = await db.select().from(invitesTable).where(and(eq(invitesTable.token, token))).limit(1);
    if (!invites.length) { res.status(404).json({ error: "Invite not found" }); return; }
    const invite = invites[0];
    if (invite.acceptedAt) { res.status(400).json({ error: "Invite already used" }); return; }
    if (new Date(invite.expiresAt) < new Date()) { res.status(400).json({ error: "Invite expired" }); return; }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.insert(usersTable).values({
      email: invite.email,
      passwordHash,
      fullName,
      role: invite.role as any,
      organizationId: invite.organizationId,
      permissions: invite.permissions,
    }).returning();

    await db.update(invitesTable).set({ acceptedAt: new Date() }).where(eq(invitesTable.id, invite.id));

    const authToken = generateToken({ id: user[0].id, email: user[0].email, role: user[0].role, organizationId: user[0].organizationId, permissions: user[0].permissions });
    res.json({
      token: authToken,
      user: { id: user[0].id, email: user[0].email, fullName: user[0].fullName, role: user[0].role, organizationId: user[0].organizationId, permissions: user[0].permissions, organization: null },
    });
  } catch (err) {
    req.log.error({ err }, "acceptInvite error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/users/team-tree", requireAuth, async (req, res) => {
  try {
    const users = await db.select({ id: usersTable.id, fullName: usersTable.fullName, role: usersTable.role, parentUserId: usersTable.parentUserId }).from(usersTable).where(eq(usersTable.organizationId, req.user!.organizationId!));
    const tree = buildTree(users, null);
    res.json(tree[0] ?? { id: "", fullName: "", role: "", children: [] });
  } catch (err) {
    req.log.error({ err }, "teamTree error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/users/:id", requireAuth, async (req, res) => {
  try {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, req.params.id)).limit(1);
    if (!users.length) { res.status(404).json({ error: "Not found" }); return; }
    const u = users[0];
    res.json({ id: u.id, email: u.email, fullName: u.fullName, role: u.role, organizationId: u.organizationId, parentUserId: u.parentUserId, permissions: u.permissions, isActive: u.isActive, createdAt: u.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "getUser error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/users/:id", requireAuth, async (req, res) => {
  try {
    const { role, permissions, isActive } = req.body;
    const updated = await db.update(usersTable).set({ ...(role && { role }), ...(permissions !== undefined && { permissions }), ...(isActive !== undefined && { isActive }) }).where(eq(usersTable.id, req.params.id)).returning();
    if (!updated.length) { res.status(404).json({ error: "Not found" }); return; }
    const u = updated[0];
    res.json({ id: u.id, email: u.email, fullName: u.fullName, role: u.role, organizationId: u.organizationId, parentUserId: u.parentUserId, permissions: u.permissions, isActive: u.isActive, createdAt: u.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "updateUser error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/users/:id", requireAuth, async (req, res) => {
  try {
    await db.update(usersTable).set({ isActive: false }).where(eq(usersTable.id, req.params.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "deleteUser error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
