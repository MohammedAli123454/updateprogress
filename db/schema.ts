import {
  pgTable,
  serial,
  varchar,
  integer,
  date,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";

export const scheduleItems = pgTable("schedule_items", {
  id: serial("id").primaryKey(),

  // Tree structure (single-table)
  parentId: integer("parent_id"), // null = root

  // "project" | "group" | "activity"
  rowType: varchar("row_type", { length: 20 }).notNull(),

  activityCode: varchar("activity_code", { length: 30 }),
  name: varchar("name", { length: 500 }).notNull(),

  order: integer("order").notNull().default(0),

  durationDays: integer("duration_days"),
  startDate: date("start_date"),
  finishDate: date("finish_date"),

  manhours: numeric("manhours", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),

  // Progress is intentionally nullable (blank until user fills)
  progressPct: numeric("progress_pct", { precision: 5, scale: 2 }),

  weightPct: numeric("weight_pct", { precision: 7, scale: 2 })
    .notNull()
    .default("0"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type ScheduleItem = typeof scheduleItems.$inferSelect;
export type NewScheduleItem = typeof scheduleItems.$inferInsert;
