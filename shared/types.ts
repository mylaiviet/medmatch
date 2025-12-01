// Shared types for MedMatch platform

export interface AvailabilitySchedule {
  days: string[]; // Array of day names
  hours: string; // e.g., "9:00 AM - 5:00 PM"
}

export interface ScoreBreakdown {
  specialty: number;
  licenseState: number;
  location: number;
  emr: number;
  availability: number;
  collaborationType: number;
  telehealth: number;
}

export interface MatchResult {
  profile: any; // Will be Profile type from schema
  score: number;
  reasons: string[];
  scoreBreakdown: ScoreBreakdown;
}

export interface ComplianceCheck {
  compliant: boolean;
  issues: string[];
  warnings: string[];
  checks?: {
    sharedLicenseState: boolean;
    deaStatus: boolean;
    credentialExpiry: boolean;
    malpracticeCoverage: boolean;
  };
}

export interface ComplianceDashboardData {
  profile: {
    credentialVerified: boolean;
    profileComplete: boolean;
  };
  credentials: {
    expiringSoon: any[]; // Credential[]
    expired: any[];
  };
  licenseStates: any[]; // LicenseState[]
  activeAgreements: number;
  recentLogs: any[]; // ComplianceLog[]
  alerts: Array<{
    type: "warning" | "error";
    message: string;
    credentialId?: number;
  }>;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  user: AuthUser;
  profile?: any; // Profile if exists
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
  role: "Physician" | "NP";
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface FileUploadResponse {
  documentUrl: string;
  documentName: string;
}
