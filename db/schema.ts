import { sql } from "drizzle-orm";
import {
  check,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const studentResults = sqliteTable(
  "student_results",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    universityNumber: text("university_number").notNull(),
    fullName: text("full_name").notNull(),
    mark: real("mark").notNull(),
    maxMark: real("max_mark").notNull().default(100),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at")
      .notNull()
      .default(sql.raw("CURRENT_TIMESTAMP")),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql.raw("CURRENT_TIMESTAMP")),
  },
  (table) => [
    uniqueIndex("student_results_university_number_unique").on(
      table.universityNumber,
    ),
    check(
      "student_results_mark_range",
      sql.raw("mark >= 0 AND mark <= 100"),
    ),
  ],
);
