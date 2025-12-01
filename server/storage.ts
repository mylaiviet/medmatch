import {
  type User,
  type InsertUser,
  type Profile,
  type InsertProfile,
  type Credential,
  type InsertCredential,
  type LicenseState,
  type InsertLicenseState,
  type Agreement,
  type InsertAgreement,
  type Match,
  type InsertMatch,
  type ComplianceLog,
  type InsertComplianceLog,
  users,
  profiles,
  credentials,
  licenseStates,
  agreements,
  matches,
  complianceLogs,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ne, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateLastLogin(id: string): Promise<void>;

  // Profile methods
  createProfile(profile: InsertProfile): Promise<Profile>;
  getProfile(id: number): Promise<Profile | undefined>;
  getProfileByUserId(userId: string): Promise<Profile | undefined>;
  getAllProfiles(): Promise<Profile[]>;
  getProfilesByRole(role: string): Promise<Profile[]>;
  updateProfile(id: number, profile: Partial<InsertProfile>): Promise<Profile | undefined>;

  // Credential methods
  createCredential(credential: InsertCredential): Promise<Credential>;
  getCredential(id: number): Promise<Credential | undefined>;
  getCredentialsByProfile(profileId: number): Promise<Credential[]>;
  updateCredential(id: number, data: Partial<InsertCredential>): Promise<Credential | undefined>;
  deleteCredential(id: number): Promise<void>;
  getExpiringCredentials(profileId: number, daysThreshold: number): Promise<Credential[]>;

  // License State methods
  createLicenseState(licenseState: InsertLicenseState): Promise<LicenseState>;
  getLicenseStatesByProfile(profileId: number): Promise<LicenseState[]>;
  deleteLicenseState(id: number): Promise<void>;

  // Agreement methods
  createAgreement(agreement: InsertAgreement): Promise<Agreement>;
  getAgreement(id: number): Promise<Agreement | undefined>;
  getAgreementsByProfile(profileId: number): Promise<Agreement[]>;
  updateAgreement(id: number, data: Partial<Agreement>): Promise<Agreement | undefined>;

  // Match methods
  createMatch(match: InsertMatch): Promise<Match>;
  getMatch(id: number): Promise<Match | undefined>;
  getMatchesByProfile(profileId: number): Promise<Match[]>;
  updateMatchStatus(id: number, status: string, initiatedBy?: number): Promise<Match | undefined>;

  // Compliance Log methods
  createComplianceLog(log: InsertComplianceLog): Promise<ComplianceLog>;
  getComplianceLogsByProfile(profileId: number, limit?: number): Promise<ComplianceLog[]>;
  getComplianceLogsByAgreement(agreementId: number): Promise<ComplianceLog[]>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateLastLogin(id: string): Promise<void> {
    await db
      .update(users)
      .set({ lastLogin: new Date() })
      .where(eq(users.id, id));
  }

  // Profile methods
  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db
      .insert(profiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async getProfile(id: number): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, id));
    return profile || undefined;
  }

  async getProfileByUserId(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile || undefined;
  }

  async getAllProfiles(): Promise<Profile[]> {
    return await db.select().from(profiles);
  }

  async getProfilesByRole(role: string): Promise<Profile[]> {
    return await db.select().from(profiles).where(eq(profiles.role, role));
  }

  async updateProfile(id: number, profileData: Partial<InsertProfile>): Promise<Profile | undefined> {
    const [updated] = await db
      .update(profiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(profiles.id, id))
      .returning();
    return updated || undefined;
  }

  // Credential methods
  async createCredential(credential: InsertCredential): Promise<Credential> {
    const [newCredential] = await db
      .insert(credentials)
      .values(credential)
      .returning();
    return newCredential;
  }

  async getCredential(id: number): Promise<Credential | undefined> {
    const [credential] = await db.select().from(credentials).where(eq(credentials.id, id));
    return credential || undefined;
  }

  async getCredentialsByProfile(profileId: number): Promise<Credential[]> {
    return await db
      .select()
      .from(credentials)
      .where(eq(credentials.profileId, profileId))
      .orderBy(desc(credentials.createdAt));
  }

  async updateCredential(id: number, data: Partial<InsertCredential>): Promise<Credential | undefined> {
    const [updated] = await db
      .update(credentials)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(credentials.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteCredential(id: number): Promise<void> {
    await db.delete(credentials).where(eq(credentials.id, id));
  }

  async getExpiringCredentials(profileId: number, daysThreshold: number): Promise<Credential[]> {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    return await db
      .select()
      .from(credentials)
      .where(
        and(
          eq(credentials.profileId, profileId),
          lte(credentials.expiryDate, thresholdDate.toISOString().split('T')[0])
        )
      );
  }

  // License State methods
  async createLicenseState(licenseState: InsertLicenseState): Promise<LicenseState> {
    const [newLicenseState] = await db
      .insert(licenseStates)
      .values(licenseState)
      .returning();
    return newLicenseState;
  }

  async getLicenseStatesByProfile(profileId: number): Promise<LicenseState[]> {
    return await db
      .select()
      .from(licenseStates)
      .where(eq(licenseStates.profileId, profileId))
      .orderBy(desc(licenseStates.createdAt));
  }

  async deleteLicenseState(id: number): Promise<void> {
    await db.delete(licenseStates).where(eq(licenseStates.id, id));
  }

  // Agreement methods
  async createAgreement(agreement: InsertAgreement): Promise<Agreement> {
    const [newAgreement] = await db
      .insert(agreements)
      .values(agreement)
      .returning();
    return newAgreement;
  }

  async getAgreement(id: number): Promise<Agreement | undefined> {
    const [agreement] = await db.select().from(agreements).where(eq(agreements.id, id));
    return agreement || undefined;
  }

  async getAgreementsByProfile(profileId: number): Promise<Agreement[]> {
    return await db
      .select()
      .from(agreements)
      .where(
        or(
          eq(agreements.physicianId, profileId),
          eq(agreements.npId, profileId)
        )
      )
      .orderBy(desc(agreements.createdAt));
  }

  async updateAgreement(id: number, data: Partial<Agreement>): Promise<Agreement | undefined> {
    const [updated] = await db
      .update(agreements)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(agreements.id, id))
      .returning();
    return updated || undefined;
  }

  // Match methods
  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db
      .insert(matches)
      .values(match)
      .returning();
    return newMatch;
  }

  async getMatch(id: number): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match || undefined;
  }

  async getMatchesByProfile(profileId: number): Promise<Match[]> {
    return await db
      .select()
      .from(matches)
      .where(eq(matches.profileId, profileId))
      .orderBy(desc(matches.score));
  }

  async updateMatchStatus(id: number, status: string, initiatedBy?: number): Promise<Match | undefined> {
    const updateData: any = { status, respondedAt: new Date() };
    if (initiatedBy) {
      updateData.initiatedBy = initiatedBy;
    }

    const [updated] = await db
      .update(matches)
      .set(updateData)
      .where(eq(matches.id, id))
      .returning();
    return updated || undefined;
  }

  // Compliance Log methods
  async createComplianceLog(log: InsertComplianceLog): Promise<ComplianceLog> {
    const [newLog] = await db
      .insert(complianceLogs)
      .values(log)
      .returning();
    return newLog;
  }

  async getComplianceLogsByProfile(profileId: number, limit: number = 50): Promise<ComplianceLog[]> {
    const query = db
      .select()
      .from(complianceLogs)
      .where(eq(complianceLogs.profileId, profileId))
      .orderBy(desc(complianceLogs.createdAt));

    if (limit) {
      return await query.limit(limit);
    }
    return await query;
  }

  async getComplianceLogsByAgreement(agreementId: number): Promise<ComplianceLog[]> {
    return await db
      .select()
      .from(complianceLogs)
      .where(eq(complianceLogs.agreementId, agreementId))
      .orderBy(desc(complianceLogs.createdAt));
  }
}

export const storage = new DatabaseStorage();
