import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const cameras = pgTable("cameras", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  motorway: text("motorway").notNull(),
  imageUrl: text("image_url").notNull(),
  status: text("status").notNull().default("online"), // online, offline, maintenance
  latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey(),
  type: text("type").notNull(), // incident, closure, roadwork
  severity: text("severity").notNull(), // low, medium, high, critical
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  motorway: text("motorway").notNull(),
  startTime: timestamp("start_time").notNull().defaultNow(),
  endTime: timestamp("end_time"),
  isActive: boolean("is_active").notNull().default(true),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const motorwayStatus = pgTable("motorway_status", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(), // SH1, SH16, SH20, etc.
  status: text("status").notNull(), // open, incidents, closed
  statusDescription: text("status_description").notNull(),
  color: text("color").notNull(), // success, warning, error
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User preferences table
export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  favoriteMotorways: text().array().default(sql`ARRAY[]::text[]`),
  favoriteCamera: varchar("favorite_camera"),
  autoRefresh: boolean("auto_refresh").notNull().default(true),
  refreshInterval: integer("refresh_interval").notNull().default(30), // seconds
  alertNotifications: boolean("alert_notifications").notNull().default(true),
  theme: varchar("theme").notNull().default("light"), // light or dark
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCameraSchema = createInsertSchema(cameras).omit({
  lastUpdated: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  startTime: true,
  lastUpdated: true,
});

export const insertMotorwayStatusSchema = createInsertSchema(motorwayStatus).omit({
  lastUpdated: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  updatedAt: true,
});

export type Camera = typeof cameras.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export type MotorwayStatus = typeof motorwayStatus.$inferSelect;
export type User = typeof users.$inferSelect;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertCamera = z.infer<typeof insertCameraSchema>;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type InsertMotorwayStatus = z.infer<typeof insertMotorwayStatusSchema>;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
