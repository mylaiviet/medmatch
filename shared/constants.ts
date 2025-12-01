// User Roles
export const USER_ROLES = {
  PHYSICIAN: "Physician",
  NP: "NP",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

// Collaboration Types
export const COLLABORATION_TYPES = {
  REMOTE: "Remote",
  ONSITE: "On-site",
  HYBRID: "Hybrid",
} as const;

export type CollaborationType = (typeof COLLABORATION_TYPES)[keyof typeof COLLABORATION_TYPES];

// Credential Types
export const CREDENTIAL_TYPES = {
  STATE_LICENSE: "state_license",
  DEA: "dea",
  NPI: "npi",
  MALPRACTICE: "malpractice",
} as const;

export type CredentialType = (typeof CREDENTIAL_TYPES)[keyof typeof CREDENTIAL_TYPES];

// Match Status
export const MATCH_STATUS = {
  SUGGESTED: "suggested",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  EXPIRED: "expired",
} as const;

export type MatchStatus = (typeof MATCH_STATUS)[keyof typeof MATCH_STATUS];

// Agreement Status
export const AGREEMENT_STATUS = {
  DRAFT: "draft",
  PENDING: "pending",
  SIGNED: "signed",
  ACTIVE: "active",
  TERMINATED: "terminated",
} as const;

export type AgreementStatus = (typeof AGREEMENT_STATUS)[keyof typeof AGREEMENT_STATUS];

// Compliance Check Types
export const COMPLIANCE_CHECK_TYPES = {
  CREDENTIAL_EXPIRY: "credential_expiry",
  STATE_LICENSE: "state_license",
  DEA_STATUS: "dea_status",
  AGREEMENT_CREATION: "agreement_creation",
  MALPRACTICE_COVERAGE: "malpractice_coverage",
} as const;

export type ComplianceCheckType = (typeof COMPLIANCE_CHECK_TYPES)[keyof typeof COMPLIANCE_CHECK_TYPES];

// Compliance Status
export const COMPLIANCE_STATUS = {
  PASS: "pass",
  WARNING: "warning",
  FAIL: "fail",
} as const;

export type ComplianceStatusType = (typeof COMPLIANCE_STATUS)[keyof typeof COMPLIANCE_STATUS];

// Specialties (common ones for MVP)
export const SPECIALTIES = [
  "Family Medicine",
  "Internal Medicine",
  "Pediatrics",
  "Cardiology",
  "Dermatology",
  "Emergency Medicine",
  "Neurology",
  "Obstetrics & Gynecology",
  "Orthopedic Surgery",
  "Psychiatry",
  "Radiology",
  "Anesthesiology",
  "General Surgery",
  "Oncology",
  "Ophthalmology",
  "Urology",
  "Other",
] as const;

// EMR Systems (common ones for MVP)
export const EMR_SYSTEMS = [
  "Epic",
  "Cerner",
  "Meditech",
  "Athenahealth",
  "eClinicalWorks",
  "AllScripts",
  "NextGen",
  "Practice Fusion",
  "DrChrono",
  "Other",
] as const;

// US States (two-letter codes)
export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
] as const;

export type USState = (typeof US_STATES)[number];

// Days of the week
export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

// Match Score Weights
export const MATCH_SCORE_WEIGHTS = {
  SPECIALTY: 30,
  LICENSE_STATE: 25,
  LOCATION: 15,
  EMR: 10,
  AVAILABILITY: 10,
  COLLABORATION_TYPE: 5,
  TELEHEALTH: 5,
} as const;

// Compliance warning thresholds
export const COMPLIANCE_THRESHOLDS = {
  CREDENTIAL_EXPIRY_WARNING_DAYS: 90, // Warn if credential expires within 90 days
  CREDENTIAL_EXPIRY_CRITICAL_DAYS: 30, // Critical if expires within 30 days
} as const;

// File upload constraints
export const FILE_UPLOAD = {
  MAX_SIZE_MB: 5,
  MAX_SIZE_BYTES: 5 * 1024 * 1024,
  ALLOWED_TYPES: ['.pdf', '.jpg', '.jpeg', '.png'],
  ALLOWED_MIME_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
  ],
} as const;
