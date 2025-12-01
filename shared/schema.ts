import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, boolean, timestamp, date, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - Enhanced with email, role, and login tracking
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // "Physician" | "NP"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastLogin: timestamp("last_login"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLogin: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Profiles table - Enhanced with user link and additional fields
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  role: text("role").notNull(), // "Physician" | "NP"
  fullName: text("full_name").notNull(),

  // Medical Info
  specialty: text("specialty").notNull(),
  subspecialty: text("subspecialty"),
  yearsExperience: integer("years_experience").notNull(),

  // Location & Availability
  location: text("location").notNull(), // "City, State" format
  city: text("city").notNull(),
  state: text("state").notNull(), // Two-letter state code
  availability: jsonb("availability").notNull(), // { days: string[], hours: string }

  // Work Preferences
  collaborationType: text("collaboration_type").notNull(), // "Remote" | "On-site" | "Hybrid"
  telehealthAvailable: boolean("telehealth_available").default(false).notNull(),
  emrSystems: text("emr_systems").array().notNull(),

  // Collaboration Preferences
  collaborationPreferences: text("collaboration_preferences"),

  // Credentials Summary
  npiNumber: text("npi_number").notNull().unique(),
  deaNumber: text("dea_number"),
  hasDea: boolean("has_dea").default(false).notNull(),
  malpracticeCoverage: boolean("malpractice_coverage").default(false).notNull(),

  // Status
  credentialVerified: boolean("credential_verified").default(false).notNull(),
  profileComplete: boolean("profile_complete").default(false).notNull(),

  // Metadata
  bio: text("bio"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Credentials table - Store license details, DEA, NPI, malpractice
export const credentials = pgTable("credentials", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => profiles.id),

  // Credential Type
  credentialType: text("credential_type").notNull(), // "state_license" | "dea" | "npi" | "malpractice"

  // Credential Details
  licenseState: text("license_state"), // For state licenses
  licenseNumber: text("license_number").notNull(),
  issueDate: date("issue_date"),
  expiryDate: date("expiry_date").notNull(),

  // File Storage
  documentUrl: text("document_url"),
  documentName: text("document_name"),

  // Verification
  verified: boolean("verified").default(false).notNull(),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: varchar("verified_by"),

  // Metadata
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// License States table - Track state-specific license info
export const licenseStates = pgTable("license_states", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => profiles.id),
  state: text("state").notNull(), // Two-letter state code
  licenseNumber: text("license_number").notNull(),
  expiryDate: date("expiry_date").notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Agreements table - Enhanced with signature tracking
export const agreements = pgTable("agreements", {
  id: serial("id").primaryKey(),
  physicianId: integer("physician_id").notNull().references(() => profiles.id),
  npId: integer("np_id").notNull().references(() => profiles.id),
  matchId: integer("match_id").references(() => matches.id),

  // Agreement Details
  agreementText: text("agreement_text").notNull(),
  status: text("status").notNull(), // "draft" | "pending" | "signed" | "active" | "terminated"

  // Signature & Dates
  physicianSignedAt: timestamp("physician_signed_at"),
  npSignedAt: timestamp("np_signed_at"),
  effectiveDate: date("effective_date"),
  terminationDate: date("termination_date"),

  // Template Info
  templateVersion: text("template_version").default("1.0").notNull(),

  // Metadata
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Matches table - Enhanced with status and score breakdown
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => profiles.id),
  matchedProfileId: integer("matched_profile_id").notNull().references(() => profiles.id),

  // Match Details
  score: integer("score").notNull(), // 0-100 score
  reasons: text("reasons").array().notNull(),
  scoreBreakdown: jsonb("score_breakdown"), // { specialty: 30, location: 15, etc }

  // Status
  status: text("status").default("suggested").notNull(), // "suggested" | "accepted" | "rejected" | "expired"
  initiatedBy: integer("initiated_by").references(() => profiles.id),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  respondedAt: timestamp("responded_at"),
});

// Compliance Logs table - Log compliance checks
export const complianceLogs = pgTable("compliance_logs", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => profiles.id),
  agreementId: integer("agreement_id").references(() => agreements.id),

  // Compliance Check
  checkType: text("check_type").notNull(), // "credential_expiry" | "state_license" | "dea_status" | "agreement_creation"
  status: text("status").notNull(), // "pass" | "warning" | "fail"

  // Details
  message: text("message").notNull(),
  details: jsonb("details"),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  credentialVerified: true,
  profileComplete: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCredentialSchema = createInsertSchema(credentials).omit({
  id: true,
  verified: true,
  verifiedAt: true,
  verifiedBy: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLicenseStateSchema = createInsertSchema(licenseStates).omit({
  id: true,
  active: true,
  createdAt: true,
});

export const insertAgreementSchema = createInsertSchema(agreements).omit({
  id: true,
  physicianSignedAt: true,
  npSignedAt: true,
  effectiveDate: true,
  terminationDate: true,
  templateVersion: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  status: true,
  respondedAt: true,
  createdAt: true,
});

export const insertComplianceLogSchema = createInsertSchema(complianceLogs).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profiles.$inferSelect;

export type InsertCredential = z.infer<typeof insertCredentialSchema>;
export type Credential = typeof credentials.$inferSelect;

export type InsertLicenseState = z.infer<typeof insertLicenseStateSchema>;
export type LicenseState = typeof licenseStates.$inferSelect;

export type InsertAgreement = z.infer<typeof insertAgreementSchema>;
export type Agreement = typeof agreements.$inferSelect;

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

export type InsertComplianceLog = z.infer<typeof insertComplianceLogSchema>;
export type ComplianceLog = typeof complianceLogs.$inferSelect;
