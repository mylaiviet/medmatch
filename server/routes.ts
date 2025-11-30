import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProfileSchema, type Profile, type InsertProfile } from "@shared/schema";
import { z } from "zod";

// Matching algorithm
function calculateMatch(profile: Profile, candidate: Profile): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  // Specialty Match (High weight - 40 points)
  if (candidate.specialty === profile.specialty) {
    score += 40;
    reasons.push("Perfect Specialty Match");
  }

  // Location Match (Medium weight - 30 points)
  if (candidate.location === profile.location) {
    score += 30;
    reasons.push("Same Location");
  }

  // EMR Match (Medium weight - 20 points)
  const commonEMR = candidate.emrSystems.some(e => profile.emrSystems.includes(e));
  if (commonEMR) {
    score += 20;
    reasons.push("Compatible EMR System");
  }

  // Collaboration Type Match (Low weight - 10 points)
  if (candidate.collaborationType === profile.collaborationType) {
    score += 10;
    reasons.push("Preferred Work Style Match");
  }

  return { score, reasons };
}

// State compliance check (simplified for MVP)
function checkStateCompliance(physician: Profile, np: Profile): { compliant: boolean; issues: string[] } {
  const issues: string[] = [];
  
  // Basic checks
  if (!physician.hasDea) {
    issues.push("Physician must have DEA registration");
  }
  
  if (!np.credentialVerified) {
    issues.push("NP credentials must be verified");
  }

  // Location-based rules (simplified - in production this would be state-specific)
  if (physician.location !== np.location) {
    issues.push("Collaborative agreement typically requires same state practice");
  }

  return {
    compliant: issues.length === 0,
    issues
  };
}

// Generate agreement text
function generateAgreementText(physician: Profile, np: Profile): string {
  const today = new Date().toLocaleDateString();
  
  return `COLLABORATIVE PRACTICE AGREEMENT

This Collaborative Practice Agreement ("Agreement") is entered into on ${today}, by and between ${physician.fullName} ("Collaborating Physician") and ${np.fullName} ("Nurse Practitioner").

1. PURPOSE
The purpose of this Agreement is to define the working relationship and parameters of collaboration between the Physician and the Nurse Practitioner in accordance with state laws and regulations governing the practice of advanced practice nursing.

2. SCOPE OF PRACTICE
The Nurse Practitioner shall provide patient care services within their education, training, and certification in the specialty of ${np.specialty}. The Physician shall be available for consultation regarding diagnosis, treatment planning, and prescribing matters.

3. LOCATION OF PRACTICE
Primary practice location: ${np.location}
Collaboration Type: ${np.collaborationType}

4. PRESCRIPTIVE AUTHORITY
The Nurse Practitioner may prescribe medications, including controlled substances (Schedules III-V), in accordance with the Nurse Practitioner's DEA registration and state regulations.

5. EMR SYSTEMS
Both parties shall utilize compatible EMR systems: ${np.emrSystems.join(", ")}

6. CONSULTATION REQUIREMENTS
The Physician agrees to be available for consultation ${np.collaborationType === 'Remote' ? 'via telecommunication' : 'in-person and via phone'} during standard practice hours.

7. TERM
This Agreement shall commence on the date first written above and shall continue until terminated by either party with 30 days written notice.`;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Create Profile
  app.post("/api/profiles", async (req, res) => {
    try {
      const validatedData = insertProfileSchema.parse(req.body);
      const profile = await storage.createProfile(validatedData);
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Validation error", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create profile" });
      }
    }
  });

  // Get Profile by ID
  app.get("/api/profiles/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const profile = await storage.getProfile(id);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // Get All Profiles
  app.get("/api/profiles", async (req, res) => {
    try {
      const profiles = await storage.getAllProfiles();
      res.json(profiles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profiles" });
    }
  });

  // Find Matches
  app.post("/api/matches/find", async (req, res) => {
    try {
      const { profileId } = req.body;
      
      if (!profileId) {
        return res.status(400).json({ error: "profileId is required" });
      }

      const profile = await storage.getProfile(profileId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      // Get candidates (opposite role)
      const targetRole = profile.role === "Physician" ? "NP" : "Physician";
      const candidates = await storage.getProfilesByRole(targetRole);

      // Calculate matches
      const matchResults = candidates.map(candidate => {
        const { score, reasons } = calculateMatch(profile, candidate);
        return {
          profile: candidate,
          score,
          reasons
        };
      }).sort((a, b) => b.score - a.score);

      // Store top matches in database
      for (const match of matchResults.slice(0, 10)) {
        await storage.createMatch({
          profileId: profile.id,
          matchedProfileId: match.profile.id,
          score: match.score,
          reasons: match.reasons
        });
      }

      res.json(matchResults);
    } catch (error) {
      console.error("Match error:", error);
      res.status(500).json({ error: "Failed to find matches" });
    }
  });

  // Get Saved Matches
  app.get("/api/matches/:profileId", async (req, res) => {
    try {
      const profileId = parseInt(req.params.profileId);
      const savedMatches = await storage.getMatchesByProfile(profileId);
      
      // Enrich with profile data
      const enrichedMatches = await Promise.all(
        savedMatches.map(async (match) => {
          const matchedProfile = await storage.getProfile(match.matchedProfileId);
          return {
            profile: matchedProfile,
            score: match.score,
            reasons: match.reasons
          };
        })
      );

      res.json(enrichedMatches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  // Create Agreement
  app.post("/api/agreements", async (req, res) => {
    try {
      const { physicianId, npId } = req.body;

      if (!physicianId || !npId) {
        return res.status(400).json({ error: "Both physicianId and npId are required" });
      }

      const physician = await storage.getProfile(physicianId);
      const np = await storage.getProfile(npId);

      if (!physician || !np) {
        return res.status(404).json({ error: "Profile not found" });
      }

      // Check compliance
      const compliance = checkStateCompliance(physician, np);
      if (!compliance.compliant) {
        return res.status(400).json({ 
          error: "Compliance check failed", 
          issues: compliance.issues 
        });
      }

      // Generate agreement text
      const agreementText = generateAgreementText(physician, np);

      // Create agreement
      const agreement = await storage.createAgreement({
        physicianId,
        npId,
        status: "pending",
        agreementText
      });

      res.json(agreement);
    } catch (error) {
      console.error("Agreement creation error:", error);
      res.status(500).json({ error: "Failed to create agreement" });
    }
  });

  // Get Agreement by ID
  app.get("/api/agreements/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const agreement = await storage.getAgreement(id);
      
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }

      res.json(agreement);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch agreement" });
    }
  });

  // Get Agreements by Profile
  app.get("/api/agreements/profile/:profileId", async (req, res) => {
    try {
      const profileId = parseInt(req.params.profileId);
      const agreements = await storage.getAgreementsByProfile(profileId);
      res.json(agreements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch agreements" });
    }
  });

  // Update Agreement Status
  app.patch("/api/agreements/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }

      const agreement = await storage.updateAgreementStatus(id, status);
      
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }

      res.json(agreement);
    } catch (error) {
      res.status(500).json({ error: "Failed to update agreement" });
    }
  });

  return httpServer;
}
