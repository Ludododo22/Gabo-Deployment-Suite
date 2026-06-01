import { pgTable, text, boolean, integer, timestamp, pgEnum, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const questionTypeEnum = pgEnum("question_type", [
  "single_choice",
  "multiple_choice",
  "scale",
  "nps",
  "matrix",
  "photo",
  "signature",
  "datetime",
  "text",
  "number",
  "geolocation",
  "ranking",
]);

export const questionsTable = pgTable("questions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  surveyId: text("survey_id").notNull(),
  type: questionTypeEnum("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  required: boolean("required").notNull().default(false),
  position: integer("position").notNull().default(0),
  options: json("options").$type<string[]>(),
  skipLogic: text("skip_logic"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertQuestionSchema = createInsertSchema(questionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questionsTable.$inferSelect;
