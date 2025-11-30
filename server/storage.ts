import { 
  type User, 
  type InsertUser, 
  type Profile, 
  type InsertProfile,
  type Agreement,
  type InsertAgreement,
  type Match,
  type InsertMatch,
  users,
  profiles,
  agreements,
  matches
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ne } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Profile methods
  createProfile(profile: InsertProfile): Promise<Profile>;
  getProfile(id: number): Promise<Profile | undefined>;
  getAllProfiles(): Promise<Profile[]>;
  getProfilesByRole(role: string): Promise<Profile[]>;
  updateProfile(id: number, profile: Partial<InsertProfile>): Promise<Profile | undefined>;

  // Agreement methods
  createAgreement(agreement: InsertAgreement): Promise<Agreement>;
  getAgreement(id: number): Promise<Agreement | undefined>;
  getAgreementsByProfile(profileId: number): Promise<Agreement[]>;
  updateAgreementStatus(id: number, status: string): Promise<Agreement | undefined>;

  // Match methods
  createMatch(match: InsertMatch): Promise<Match>;
  getMatchesByProfile(profileId: number): Promise<Match[]>;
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

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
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

  async getAllProfiles(): Promise<Profile[]> {
    return await db.select().from(profiles);
  }

  async getProfilesByRole(role: string): Promise<Profile[]> {
    return await db.select().from(profiles).where(eq(profiles.role, role));
  }

  async updateProfile(id: number, profileData: Partial<InsertProfile>): Promise<Profile | undefined> {
    const [updated] = await db
      .update(profiles)
      .set(profileData)
      .where(eq(profiles.id, id))
      .returning();
    return updated || undefined;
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
      );
  }

  async updateAgreementStatus(id: number, status: string): Promise<Agreement | undefined> {
    const [updated] = await db
      .update(agreements)
      .set({ status })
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

  async getMatchesByProfile(profileId: number): Promise<Match[]> {
    return await db
      .select()
      .from(matches)
      .where(eq(matches.profileId, profileId));
  }
}

export const storage = new DatabaseStorage();
