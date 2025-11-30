import type { Profile, InsertProfile, Agreement, Match } from "@shared/schema";

const API_BASE = "/api";

export interface MatchResult {
  profile: Profile;
  score: number;
  reasons: string[];
}

// Profile API
export async function createProfile(data: InsertProfile): Promise<Profile> {
  const response = await fetch(`${API_BASE}/profiles`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create profile");
  }
  
  return response.json();
}

export async function getProfile(id: number): Promise<Profile> {
  const response = await fetch(`${API_BASE}/profiles/${id}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch profile");
  }
  
  return response.json();
}

export async function getAllProfiles(): Promise<Profile[]> {
  const response = await fetch(`${API_BASE}/profiles`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch profiles");
  }
  
  return response.json();
}

// Match API
export async function findMatches(profileId: number): Promise<MatchResult[]> {
  const response = await fetch(`${API_BASE}/matches/find`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to find matches");
  }
  
  return response.json();
}

export async function getSavedMatches(profileId: number): Promise<MatchResult[]> {
  const response = await fetch(`${API_BASE}/matches/${profileId}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch saved matches");
  }
  
  return response.json();
}

// Agreement API
export async function createAgreement(physicianId: number, npId: number): Promise<Agreement> {
  const response = await fetch(`${API_BASE}/agreements`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ physicianId, npId }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create agreement");
  }
  
  return response.json();
}

export async function getAgreement(id: number): Promise<Agreement> {
  const response = await fetch(`${API_BASE}/agreements/${id}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch agreement");
  }
  
  return response.json();
}

export async function getAgreementsByProfile(profileId: number): Promise<Agreement[]> {
  const response = await fetch(`${API_BASE}/agreements/profile/${profileId}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch agreements");
  }
  
  return response.json();
}

export async function updateAgreementStatus(id: number, status: string): Promise<Agreement> {
  const response = await fetch(`${API_BASE}/agreements/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  
  if (!response.ok) {
    throw new Error("Failed to update agreement status");
  }
  
  return response.json();
}
