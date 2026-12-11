import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const projects = pgTable("first_projects", {
  userId: text("user_id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  synced: boolean("synced").default(false).notNull(),
});

export const welcomes = pgTable("signup_receipts", {
  userId: text("user_id").primaryKey(),
});
