import { pgTable, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userRoleEnum = pgEnum("user_role", ["SUPER_ADMIN", "OWNER", "ADMIN_AGENCE", "CHEF_EQUIPE", "ENQUETEUR"]);

// Permission bitmask constants
export const PERMISSIONS = {
  CAN_CREATE_PROJECT: 1,
  CAN_INVITE_USERS: 2,
  CAN_VIEW_ALL_RESPONSES: 4,
  CAN_EXPORT_DATA: 8,
  CAN_MANAGE_BILLING: 16,
  CAN_ASSIGN_MISSIONS: 32,
} as const;

export const usersTable = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  role: userRoleEnum("role").notNull().default("ENQUETEUR"),
  organizationId: text("organization_id"),
  parentUserId: text("parent_user_id"),
  permissions: integer("permissions").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
