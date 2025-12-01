# UGL-F: Data Hygiene

**Layer**: F
**Priority**: CRITICAL
**Order**: 6th (After UGL-A through UGL-E)

## Purpose
All PII/PHI must be sanitized, encrypted, or excluded unless user approves. Prevent data leaks in logs, errors, and external communications.

## PII/PHI Classification

### PHI (Protected Health Information)
**Definition**: Individually identifiable health information
**Examples in MedMatch**:
- Provider full names
- NPI numbers
- DEA numbers
- License numbers
- State licenses
- Email addresses
- Malpractice insurance details
- Collaboration agreements
- Credential documents

### PII (Personally Identifiable Information)
**Definition**: Information that can identify an individual
**Examples**:
- Usernames
- Email addresses
- Phone numbers
- Physical addresses
- IP addresses
- Session IDs

### Non-Sensitive Data
**Safe to log without sanitization**:
- Profile IDs (integers)
- Match scores (numerical)
- Timestamps
- Status flags (`credentialVerified: true`)
- Enum values (`role: "Physician"`)
- Aggregated statistics

## Sanitization Rules

### Rule 1: Never Log PHI/PII Directly
**Forbidden**:
```javascript
// BAD
console.log(`Creating profile for ${user.fullName}`);
console.log(`Email: ${user.email}, NPI: ${user.npiNumber}`);
```

**Required**:
```javascript
// GOOD
console.log(`Creating profile for userId: ${user.id}`);
console.log(`Profile created: profileId=${profile.id}, role=${profile.role}`);
```

### Rule 2: Use Identifiers, Not Values
**Sanitization Pattern**:
- Log IDs instead of names
- Log counts instead of lists
- Log hashes instead of raw values

**Example**:
```javascript
// BAD
logger.log(`Agreement signed by Dr. ${physician.fullName} and ${np.fullName}`);

// GOOD
logger.log(`Agreement signed: agreementId=${id}, physicianId=${physicianId}, npId=${npId}`);
```

### Rule 3: Redact in Error Messages
**Error Handling**:
```javascript
// BAD
throw new Error(`Invalid NPI: ${npiNumber}`);

// GOOD
throw new Error(`Invalid NPI format for profileId: ${profileId}`);
```

### Rule 4: Sanitize Before External Calls
**API Responses**:
- Remove sensitive fields before sending to client
- Use DTOs (Data Transfer Objects)
- Never expose password hashes

**Example**:
```typescript
// BAD
return user; // Includes password hash

// GOOD
const { password, ...safeUser } = user;
return safeUser;
```

## Encryption Requirements

### Data at Rest
**Database**:
- Passwords: bcrypt hash (never reversible)
- Sensitive fields: Consider PostgreSQL pgcrypto for extremely sensitive data
- File uploads: S3 server-side encryption (SSE)

**Backups**:
- RDS automated backups: Encrypted
- Manual exports: PGP encryption before storage

### Data in Transit
**All PHI/PII must use HTTPS**:
- API requests: TLS 1.2 or higher
- WebSocket connections: WSS (not WS)
- File uploads: HTTPS to S3 with pre-signed URLs

### Data in Logs
**Logging Services**:
- CloudWatch Logs: Ensure no PHI in log messages
- Sentry error tracking: Sanitize error context
- Application logs: Use RIS logger with sanitization

## Sanitization Functions

### Recommended Patterns
```typescript
// Sanitize user object for logging
function sanitizeUser(user: User) {
  return {
    id: user.id,
    role: user.role,
    createdAt: user.createdAt
  };
}

// Sanitize profile for logging
function sanitizeProfile(profile: Profile) {
  return {
    id: profile.id,
    role: profile.role,
    specialty: profile.specialty,
    state: profile.state, // Two-letter code is low-risk
    credentialVerified: profile.credentialVerified
  };
}

// Mask partial data for support
function maskEmail(email: string) {
  const [local, domain] = email.split('@');
  return `${local.slice(0, 2)}***@${domain}`;
}
```

## User Approval for PHI Access

### When Approval Required
**Scenarios**:
1. Displaying PHI in UI (requires authentication)
2. Exporting PHI to PDF (requires user action)
3. Sending PHI via email (requires explicit consent)
4. Sharing PHI with third parties (requires BAA)

### Approval Format
**Explicit Consent**:
```typescript
// User must check consent box
const consent = {
  agreedToTerms: true,
  agreedToDataSharing: true,
  timestamp: new Date(),
  ipAddress: req.ip // For audit trail
};
```

### Audit Trail
**Log all PHI access with user consent**:
```typescript
logRIS({
  ris_class: "RIS_COMPLIANCE",
  ris_id: "COMPLIANCE-20251130-PHI-001",
  actor: "Frontend-MM",
  context: "User downloaded agreement PDF",
  intent: "Provide signed agreement to user",
  action: "Generated PDF with PHI",
  signal: "SUCCESS: User consent verified",
  followup: "PDF downloaded by userId: 123"
});
```

## Data Deletion

### Right to Be Forgotten
**User-Requested Deletion**:
1. Soft delete: Set `deletedAt` timestamp
2. Grace period: 30 days for recovery
3. Hard delete: Permanently remove PHI after grace period
4. Audit logs: Retain (no PHI, only actions)

### Deletion Procedure
```typescript
// Soft delete
await db.update(users).set({
  deletedAt: new Date(),
  email: `deleted_${userId}@medmatch.local`, // Prevent re-registration
  username: `deleted_${userId}`
}).where(eq(users.id, userId));

// Hard delete (after 30 days)
await db.delete(users).where(eq(users.id, userId));
await db.delete(profiles).where(eq(profiles.userId, userId));
// Cascade deletes credentials, matches, etc.
```

### What to Retain
**Never Delete**:
- Compliance logs (RIS logs in `sessions/ris-logs/`)
- Aggregated statistics (anonymized)
- System audit trail (no PHI)

## Third-Party Services

### Business Associate Agreements (BAA)
**Required for**:
- AWS (RDS, S3, CloudWatch)
- Email service (SendGrid, AWS SES)
- Error tracking (Sentry)
- Any service that processes PHI

### Data Minimization
**Only share what's necessary**:
- AWS S3: Store credential documents (encrypted)
- SendGrid: Send emails with minimal PHI (just name, email)
- Sentry: No PHI in error messages (sanitize before sending)

## Sanitization Checklist

Before any data leaves the application boundary:
- [ ] Is this PHI/PII?
- [ ] Can I use an ID instead of the value?
- [ ] Have I sanitized error messages?
- [ ] Is encryption enabled for transit?
- [ ] Do I have user consent (if required)?
- [ ] Is this logged appropriately (RIS log)?
- [ ] Have I considered audit requirements?

## Examples

### GOOD: Sanitized Logging
```typescript
// Profile creation
logger.info(`Profile created: profileId=${profile.id}, role=${profile.role}`);
logRIS({
  ris_class: "RIS_APP",
  ris_id: "APP-20251130-001",
  actor: "Backend-MM",
  context: "Profile creation",
  intent: "Create new provider profile",
  action: "Inserted into profiles table",
  signal: `SUCCESS: profileId=${profile.id}`,
  followup: "None"
});
```

### BAD: PHI in Logs
```typescript
// NEVER DO THIS
console.log(`Created profile for Dr. ${fullName}, NPI: ${npiNumber}`);
logger.error(`Invalid license for ${email}: ${licenseNumber}`);
```

### GOOD: Sanitized Error Response
```typescript
// API error response
res.status(400).json({
  error: "Invalid NPI format",
  field: "npiNumber",
  profileId: profile.id
});
// No NPI value exposed
```

### BAD: PHI in Error Response
```typescript
// NEVER DO THIS
res.status(400).json({
  error: `Invalid NPI: ${npiNumber}`,
  user: user // Includes password hash
});
```

## Related UGLs
- UGL-E (Compliance): HIPAA requires PHI protection
- UGL-K (RIS Logging): Audit trail without PHI leakage
- UGL-G (No Hallucination): Don't log speculative PHI
- UGL-D (Execution Safety): Sanitize before external writes
