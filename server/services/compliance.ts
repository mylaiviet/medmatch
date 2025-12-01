import type { Profile, Credential, LicenseState } from "@shared/schema";
import type { ComplianceCheck } from "@shared/types";
import { storage } from "../storage";
import { COMPLIANCE_THRESHOLDS, COMPLIANCE_CHECK_TYPES, COMPLIANCE_STATUS } from "@shared/constants";

// Check if two profiles share at least one license state
async function checkSharedLicenseState(
  physicianId: number,
  npId: number
): Promise<{ pass: boolean; message: string }> {
  const physicianLicenses = await storage.getLicenseStatesByProfile(physicianId);
  const npLicenses = await storage.getLicenseStatesByProfile(npId);

  const physicianStates = new Set(physicianLicenses.map(l => l.state));
  const npStates = npLicenses.map(l => l.state);

  const sharedStates = npStates.filter(state => physicianStates.has(state));

  if (sharedStates.length === 0) {
    return {
      pass: false,
      message: "Physician and NP must share at least one licensed state"
    };
  }

  return {
    pass: true,
    message: `Shared license state(s): ${sharedStates.join(", ")}`
  };
}

// Check DEA status compatibility
async function checkDeaStatus(
  physician: Profile,
  np: Profile
): Promise<{ pass: boolean; message: string }> {
  // For collaborating, typically the physician should have DEA
  if (!physician.hasDea) {
    return {
      pass: false,
      message: "Physician must have valid DEA registration for collaboration"
    };
  }

  // NP may or may not have DEA depending on state requirements
  // This is a simplified check - in production would be state-specific
  return {
    pass: true,
    message: "DEA requirements satisfied"
  };
}

// Check for expiring or expired credentials
async function checkCredentialExpiry(
  profileId: number
): Promise<{ warnings: string[]; errors: string[] }> {
  const credentials = await storage.getCredentialsByProfile(profileId);
  const warnings: string[] = [];
  const errors: string[] = [];

  const now = new Date();
  const warningThreshold = new Date();
  warningThreshold.setDate(now.getDate() + COMPLIANCE_THRESHOLDS.CREDENTIAL_EXPIRY_WARNING_DAYS);

  const criticalThreshold = new Date();
  criticalThreshold.setDate(now.getDate() + COMPLIANCE_THRESHOLDS.CREDENTIAL_EXPIRY_CRITICAL_DAYS);

  for (const cred of credentials) {
    const expiryDate = new Date(cred.expiryDate);

    if (expiryDate < now) {
      errors.push(`${cred.credentialType} has expired (${cred.expiryDate})`);
    } else if (expiryDate < criticalThreshold) {
      errors.push(
        `${cred.credentialType} expires soon (${cred.expiryDate}) - CRITICAL`
      );
    } else if (expiryDate < warningThreshold) {
      warnings.push(
        `${cred.credentialType} expires in less than 90 days (${cred.expiryDate})`
      );
    }
  }

  return { warnings, errors };
}

// Check malpractice coverage
function checkMalpracticeCoverage(
  physician: Profile,
  np: Profile
): { pass: boolean; message: string } {
  if (!physician.malpracticeCoverage || !np.malpracticeCoverage) {
    return {
      pass: false,
      message: "Both parties must have active malpractice coverage"
    };
  }

  return {
    pass: true,
    message: "Malpractice coverage verified for both parties"
  };
}

// Main compliance check function for creating an agreement
export async function checkComplianceForAgreement(
  physicianId: number,
  npId: number
): Promise<ComplianceCheck> {
  const physician = await storage.getProfile(physicianId);
  const np = await storage.getProfile(npId);

  if (!physician || !np) {
    throw new Error("One or both profiles not found");
  }

  const issues: string[] = [];
  const warnings: string[] = [];

  // Check shared license state
  const licenseStateCheck = await checkSharedLicenseState(physicianId, npId);
  const sharedLicenseState = licenseStateCheck.pass;
  if (!licenseStateCheck.pass) {
    issues.push(licenseStateCheck.message);
  }

  // Check DEA status
  const deaCheck = await checkDeaStatus(physician, np);
  const deaStatus = deaCheck.pass;
  if (!deaCheck.pass) {
    issues.push(deaCheck.message);
  }

  // Check malpractice coverage
  const malpracticeCheck = checkMalpracticeCoverage(physician, np);
  const malpracticeCoverage = malpracticeCheck.pass;
  if (!malpracticeCheck.pass) {
    warnings.push(malpracticeCheck.message);
  }

  // Check credential expiry for both parties
  const physicianCredExpiry = await checkCredentialExpiry(physicianId);
  const npCredExpiry = await checkCredentialExpiry(npId);

  const credentialExpiry =
    physicianCredExpiry.errors.length === 0 &&
    npCredExpiry.errors.length === 0;

  if (physicianCredExpiry.errors.length > 0) {
    issues.push(...physicianCredExpiry.errors.map(e => `Physician: ${e}`));
  }
  if (npCredExpiry.errors.length > 0) {
    issues.push(...npCredExpiry.errors.map(e => `NP: ${e}`));
  }

  warnings.push(...physicianCredExpiry.warnings.map(w => `Physician: ${w}`));
  warnings.push(...npCredExpiry.warnings.map(w => `NP: ${w}`));

  const compliant = issues.length === 0;

  // Log compliance check
  await storage.createComplianceLog({
    profileId: physicianId,
    checkType: COMPLIANCE_CHECK_TYPES.AGREEMENT_CREATION,
    status: compliant ? COMPLIANCE_STATUS.PASS : COMPLIANCE_STATUS.FAIL,
    message: compliant
      ? "Compliance check passed for agreement creation"
      : "Compliance check failed",
    details: { issues, warnings, checks: {
      sharedLicenseState,
      deaStatus,
      credentialExpiry,
      malpracticeCoverage,
    } },
  });

  return {
    compliant,
    issues,
    warnings,
    checks: {
      sharedLicenseState,
      deaStatus,
      credentialExpiry,
      malpracticeCoverage,
    },
  };
}

// Get compliance dashboard data for a profile
export async function getComplianceDashboard(profileId: number) {
  const profile = await storage.getProfile(profileId);
  if (!profile) {
    throw new Error("Profile not found");
  }

  const credentials = await storage.getCredentialsByProfile(profileId);
  const licenseStates = await storage.getLicenseStatesByProfile(profileId);
  const agreements = await storage.getAgreementsByProfile(profileId);
  const recentLogs = await storage.getComplianceLogsByProfile(profileId, 10);

  // Check for expiring credentials
  const expiryCheck = await checkCredentialExpiry(profileId);

  const expiringSoon = credentials.filter(c => {
    const expiryDate = new Date(c.expiryDate);
    const warningThreshold = new Date();
    warningThreshold.setDate(
      warningThreshold.getDate() + COMPLIANCE_THRESHOLDS.CREDENTIAL_EXPIRY_WARNING_DAYS
    );
    return expiryDate < warningThreshold && expiryDate >= new Date();
  });

  const expired = credentials.filter(c => {
    const expiryDate = new Date(c.expiryDate);
    return expiryDate < new Date();
  });

  const activeAgreements = agreements.filter(
    a => a.status === "active" || a.status === "signed"
  ).length;

  // Generate alerts
  const alerts: Array<{ type: "warning" | "error"; message: string; credentialId?: number }> = [];

  for (const error of expiryCheck.errors) {
    alerts.push({ type: "error", message: error });
  }
  for (const warning of expiryCheck.warnings) {
    alerts.push({ type: "warning", message: warning });
  }

  if (!profile.profileComplete) {
    alerts.push({
      type: "warning",
      message: "Please complete your profile to start matching"
    });
  }

  return {
    profile: {
      credentialVerified: profile.credentialVerified,
      profileComplete: profile.profileComplete,
    },
    credentials: {
      expiringSoon,
      expired,
    },
    licenseStates,
    activeAgreements,
    recentLogs,
    alerts,
  };
}
