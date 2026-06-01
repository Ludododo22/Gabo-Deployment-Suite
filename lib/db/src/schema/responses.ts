import { pgTable, text, integer, timestamp, json, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const syncStatusEnum = pgEnum("sync_status", ["pending", "uploading", "completed", "failed"]);

export const responsesTable = pgTable("responses", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  surveyId: text("survey_id").notNull(),
  respondentId: text("respondent_id"),
  organizationId: text("organization_id").notNull(),
  answers: json("answers").notNull().$type<Record<string, unknown>>(),
  geolocation: json("geolocation").$type<{ lat: number; lng: number; accuracy?: number }>(),
  deviceInfo: text("device_info"),
  duration: integer("duration"),
  offlineId: text("offline_id").unique(),
  syncStatus: syncStatusEnum("sync_status").notNull().default("completed"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertResponseSchema = createInsertSchema(responsesTable).omit({ id: true, submittedAt: true });
export type InsertResponse = z.infer<typeof insertResponseSchema>;
export type SurveyResponse = typeof responsesTable.$inferSelect;

export const activityLogTable = pgTable("activity_log", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  organizationId: text("organization_id").notNull(),
  type: text("type").notNull(),
  message: text("message").notNull(),
  userId: text("user_id"),
  userName: text("user_name"),
  surveyId: text("survey_id"),
  surveyTitle: text("survey_title"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertActivityLogSchema = createInsertSchema(activityLogTable).omit({ id: true, createdAt: true });
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogTable.$inferSelect;
