import { pgTable, text, boolean, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const surveyStatusEnum = pgEnum("survey_status", ["draft", "published", "archived"]);

export const surveysTable = pgTable("surveys", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  description: text("description"),
  status: surveyStatusEnum("status").notNull().default("draft"),
  organizationId: text("organization_id").notNull(),
  createdById: text("created_by_id").notNull(),
  geofencingEnabled: boolean("geofencing_enabled").notNull().default(false),
  geofenceLat: real("geofence_lat"),
  geofenceLng: real("geofence_lng"),
  geofenceRadius: real("geofence_radius"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSurveySchema = createInsertSchema(surveysTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSurvey = z.infer<typeof insertSurveySchema>;
export type Survey = typeof surveysTable.$inferSelect;
