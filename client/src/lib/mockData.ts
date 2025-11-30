import { z } from "zod";

export const specialties = [
  "Family Medicine",
  "Internal Medicine",
  "Pediatrics",
  "Psychiatry",
  "Women's Health",
  "Gerontology",
  "Acute Care",
] as const;

export const locations = [
  "New York, NY",
  "Los Angeles, CA",
  "Chicago, IL",
  "Houston, TX",
  "Phoenix, AZ",
  "Philadelphia, PA",
  "San Antonio, TX",
  "San Diego, CA",
] as const;

export const emrSystems = [
  "Epic",
  "Cerner",
  "Allscripts",
  "AthenaHealth",
  "eClinicalWorks",
  "NextGen",
  "Practice Fusion",
] as const;

export type Specialty = typeof specialties[number];
export type Location = typeof locations[number];
export type EMR = typeof emrSystems[number];

export interface UserProfile {
  id: string;
  name: string;
  role: "Physician" | "NP";
  specialty: Specialty;
  location: Location;
  emr: EMR[];
  bio: string;
  yearsExperience: number;
  hasDea: boolean;
  collaborationType: "Remote" | "On-site" | "Hybrid";
  imageUrl?: string;
}

export const mockPhysicians: UserProfile[] = [
  {
    id: "dr-1",
    name: "Dr. Sarah Chen",
    role: "Physician",
    specialty: "Family Medicine",
    location: "New York, NY",
    emr: ["Epic", "AthenaHealth"],
    bio: "Board certified Family Physician with 15 years of experience. Looking to collaborate with independent NPs.",
    yearsExperience: 15,
    hasDea: true,
    collaborationType: "Hybrid",
    imageUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200&h=200",
  },
  {
    id: "dr-2",
    name: "Dr. James Wilson",
    role: "Physician",
    specialty: "Psychiatry",
    location: "Los Angeles, CA",
    emr: ["Cerner"],
    bio: "Psychiatrist specializing in anxiety disorders. Passionate about expanding access to mental health care.",
    yearsExperience: 8,
    hasDea: true,
    collaborationType: "Remote",
    imageUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200&h=200",
  },
  {
    id: "dr-3",
    name: "Dr. Emily Rodriguez",
    role: "Physician",
    specialty: "Pediatrics",
    location: "Chicago, IL",
    emr: ["eClinicalWorks"],
    bio: "Dedicated Pediatrician loving to support NPs in building their own pediatric practices.",
    yearsExperience: 12,
    hasDea: true,
    collaborationType: "On-site",
    imageUrl: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=200&h=200",
  },
];

export const mockNPs: UserProfile[] = [
  {
    id: "np-1",
    name: "David Kim, NP",
    role: "NP",
    specialty: "Family Medicine",
    location: "New York, NY",
    emr: ["Epic"],
    bio: "Experienced FNP looking for a collaborative physician for a new private practice.",
    yearsExperience: 5,
    hasDea: true,
    collaborationType: "Hybrid",
    imageUrl: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=200&h=200",
  },
];

export interface MatchResult {
  profile: UserProfile;
  score: number;
  reasons: string[];
}

export function findMatches(userProfile: UserProfile): MatchResult[] {
  const pool = userProfile.role === "Physician" ? mockNPs : mockPhysicians;
  
  return pool.map((candidate) => {
    let score = 0;
    const reasons: string[] = [];

    // Specialty Match (High weight)
    if (candidate.specialty === userProfile.specialty) {
      score += 40;
      reasons.push("Perfect Specialty Match");
    }

    // Location Match (Medium weight)
    if (candidate.location === userProfile.location) {
      score += 30;
      reasons.push("Same Location");
    }

    // EMR Match (Medium weight)
    const commonEMR = candidate.emr.some(e => userProfile.emr.includes(e));
    if (commonEMR) {
      score += 20;
      reasons.push("Compatible EMR System");
    }

    // Collaboration Type Match
    if (candidate.collaborationType === userProfile.collaborationType) {
      score += 10;
      reasons.push("Preferred Work Style Match");
    }

    return { profile: candidate, score, reasons };
  }).sort((a, b) => b.score - a.score);
}
