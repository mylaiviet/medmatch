import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Medical Profiles
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(), // "Physician" or "NP"
  fullName: text("full_name").notNull(),
  specialty: text("specialty").notNull(),
  location: text("location").notNull(),
  emrSystems: text("emr_systems").array().notNull(),
  deaNumber: text("dea_number").notNull(),
  yearsExperience: integer("years_experience").notNull(),
  bio: text("bio").notNull(),
  collaborationType: text("collaboration_type").notNull(), // "Remote", "On-site", "Hybrid"
  hasDea: boolean("has_dea").default(true),
  credentialVerified: boolean("credential_verified").default(true),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const agreements = pgTable("agreements", {
  id: serial("id").primaryKey(),
  physicianId: integer("physician_id").notNull().references(() => profiles.id),
  npId: integer("np_id").notNull().references(() => profiles.id),
  status: text("status").notNull(), // "pending", "signed", "active"
  agreementText: text("agreement_text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => profiles.id),
  matchedProfileId: integer("matched_profile_id").notNull().references(() => profiles.id),
  score: integer("score").notNull(),
  reasons: text("reasons").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  credentialVerified: true,
  createdAt: true,
  imageUrl: true,
});

export const insertAgreementSchema = createInsertSchema(agreements).omit({
  id: true,
  createdAt: true,
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profiles.$inferSelect;
export type InsertAgreement = z.infer<typeof insertAgreementSchema>;
export type Agreement = typeof agreements.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;
