import type { Profile } from "@shared/schema";
import type { ScoreBreakdown } from "@shared/types";
import { MATCH_SCORE_WEIGHTS } from "@shared/constants";
import { storage } from "../storage";

interface MatchCalculationResult {
  score: number;
  reasons: string[];
  scoreBreakdown: ScoreBreakdown;
}

// Calculate days overlap between two arrays of days
function calculateDaysOverlap(days1: string[], days2: string[]): number {
  const overlap = days1.filter(day => days2.includes(day)).length;
  return overlap;
}

// Enhanced matching algorithm with detailed scoring
export function calculateMatch(
  profile: Profile,
  candidate: Profile
): MatchCalculationResult {
  let totalScore = 0;
  const reasons: string[] = [];
  const scoreBreakdown: ScoreBreakdown = {
    specialty: 0,
    licenseState: 0,
    location: 0,
    emr: 0,
    availability: 0,
    collaborationType: 0,
    telehealth: 0,
  };

  // 1. Specialty Match (30 points)
  if (candidate.specialty === profile.specialty) {
    scoreBreakdown.specialty = MATCH_SCORE_WEIGHTS.SPECIALTY;
    totalScore += MATCH_SCORE_WEIGHTS.SPECIALTY;
    reasons.push(`Perfect specialty match: ${profile.specialty}`);
  }

  // 2. Location Match (15 points for exact city/state, partial for state only)
  if (candidate.city === profile.city && candidate.state === profile.state) {
    scoreBreakdown.location = MATCH_SCORE_WEIGHTS.LOCATION;
    totalScore += MATCH_SCORE_WEIGHTS.LOCATION;
    reasons.push(`Same location: ${profile.city}, ${profile.state}`);
  } else if (candidate.state === profile.state) {
    scoreBreakdown.location = Math.floor(MATCH_SCORE_WEIGHTS.LOCATION / 2);
    totalScore += scoreBreakdown.location;
    reasons.push(`Same state: ${profile.state}`);
  }

  // 3. EMR Compatibility (10 points)
  const commonEMR = candidate.emrSystems.filter(emr =>
    profile.emrSystems.includes(emr)
  );
  if (commonEMR.length > 0) {
    scoreBreakdown.emr = MATCH_SCORE_WEIGHTS.EMR;
    totalScore += MATCH_SCORE_WEIGHTS.EMR;
    reasons.push(`Compatible EMR system: ${commonEMR.join(", ")}`);
  }

  // 4. Availability Overlap (10 points)
  const profileAvailability = profile.availability as any;
  const candidateAvailability = candidate.availability as any;

  if (profileAvailability?.days && candidateAvailability?.days) {
    const daysOverlap = calculateDaysOverlap(
      profileAvailability.days,
      candidateAvailability.days
    );

    if (daysOverlap > 0) {
      // Score proportionally based on overlap
      const overlapPercentage = daysOverlap / Math.max(
        profileAvailability.days.length,
        candidateAvailability.days.length
      );
      scoreBreakdown.availability = Math.floor(MATCH_SCORE_WEIGHTS.AVAILABILITY * overlapPercentage);
      totalScore += scoreBreakdown.availability;
      reasons.push(`${daysOverlap} overlapping day(s) of availability`);
    }
  }

  // 5. Collaboration Type Match (5 points)
  if (candidate.collaborationType === profile.collaborationType) {
    scoreBreakdown.collaborationType = MATCH_SCORE_WEIGHTS.COLLABORATION_TYPE;
    totalScore += MATCH_SCORE_WEIGHTS.COLLABORATION_TYPE;
    reasons.push(`Matching collaboration preference: ${profile.collaborationType}`);
  } else if (
    candidate.collaborationType === "Hybrid" ||
    profile.collaborationType === "Hybrid"
  ) {
    // Hybrid matches with anything
    scoreBreakdown.collaborationType = Math.floor(MATCH_SCORE_WEIGHTS.COLLABORATION_TYPE / 2);
    totalScore += scoreBreakdown.collaborationType;
    reasons.push(`Flexible collaboration types`);
  }

  // 6. Telehealth Compatibility (5 points)
  if (candidate.telehealthAvailable && profile.telehealthAvailable) {
    scoreBreakdown.telehealth = MATCH_SCORE_WEIGHTS.TELEHEALTH;
    totalScore += MATCH_SCORE_WEIGHTS.TELEHEALTH;
    reasons.push(`Both support telehealth`);
  }

  // Note: License state compatibility will be checked separately in compliance
  // For matching score, we'll award points if they're in the same state
  if (candidate.state === profile.state) {
    scoreBreakdown.licenseState = MATCH_SCORE_WEIGHTS.LICENSE_STATE;
    totalScore += MATCH_SCORE_WEIGHTS.LICENSE_STATE;
    // Don't add duplicate reason if already mentioned in location
    if (candidate.city !== profile.city) {
      reasons.push(`Licensed in same state: ${profile.state}`);
    }
  }

  return {
    score: totalScore,
    reasons,
    scoreBreakdown,
  };
}

// Find matches for a profile
export async function findMatches(profileId: number) {
  const profile = await storage.getProfile(profileId);

  if (!profile) {
    throw new Error("Profile not found");
  }

  // Get candidates (opposite role)
  const targetRole = profile.role === "Physician" ? "NP" : "Physician";
  const candidates = await storage.getProfilesByRole(targetRole);

  // Filter out profiles that are not complete
  const completeCandidates = candidates.filter(c => c.profileComplete);

  // Calculate matches
  const matchResults = completeCandidates.map(candidate => {
    const result = calculateMatch(profile, candidate);
    return {
      profile: candidate,
      ...result,
    };
  }).sort((a, b) => b.score - a.score);

  return matchResults;
}
