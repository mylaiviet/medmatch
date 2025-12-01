# UGL-E: SOC2/HIPAA Orientation

**Layer**: E
**Priority**: HIGH
**Order**: 5th (After UGL-A through UGL-D)

## Purpose
All decisions must be structured as audit-ready. Require deterministic steps, inputs, outputs for HIPAA/SOC2 compliance.

## Compliance Requirements

### HIPAA (Health Insurance Portability and Accountability Act)
**Applies to**: MedMatch handles PHI (Protected Health Information)

**PHI Includes**:
- Provider names
- NPI numbers
- License numbers
- DEA numbers
- Email addresses
- State licenses
- Malpractice insurance details
- Collaboration agreements (contain provider identities)

**Not PHI**:
- Anonymized matching scores
- Aggregate statistics
- De-identified research data

### SOC2 (Service Organization Control 2)
**Trust Principles**:
- **Security**: Access controls, encryption
- **Availability**: System uptime, reliability
- **Processing Integrity**: Data accuracy, completeness
- **Confidentiality**: Proper data handling
- **Privacy**: User consent, data rights

## Audit-Ready Decision Making

### Every Action Must Be Traceable
**Requirements**:
1. **Who**: Which agent performed action (UGL-A identity)
2. **What**: Exact action taken (file modified, API called)
3. **When**: Timestamp (ISO 8601 format)
4. **Why**: Intent and context (from PLAN_BLOCK)
5. **How**: Deterministic steps (no "trial and error")
6. **Result**: Success/failure with evidence (RIS log)

### RIS Logging for Compliance
All compliance-relevant actions must emit RIS logs:
- User authentication (RIS_AUTH)
- Data access (RIS_DB, RIS_APP)
- Agreement creation (RIS_CONTRACT)
- Credential verification (RIS_PARSER, RIS_RULE)
- Matching operations (RIS_MATCH)

### Documentation Requirements
**For every feature that handles PHI**:
- [ ] Data flow diagram
- [ ] Access control specification
- [ ] Encryption requirements (at rest, in transit)
- [ ] Retention policy
- [ ] Deletion procedure
- [ ] Audit logging

## PHI Handling Rules

### Encryption
**At Rest**:
- Database: Use PostgreSQL encryption or AWS RDS encryption
- Files: Encrypt credential documents in S3
- Backups: Encrypted snapshots

**In Transit**:
- HTTPS only (TLS 1.2+)
- No PHI in URL parameters
- No PHI in logs (sanitize before logging)

### Access Control
**Principle of Least Privilege**:
- Users can only access their own data
- Admins require MFA for PHI access
- Service accounts have minimal permissions

**RBAC (Role-Based Access Control)**:
- `physician` role: Can view own profile, matches, agreements
- `np` role: Can view own profile, matches, agreements
- `admin` role: Can view compliance logs, system health (no direct PHI access)

### Data Retention
**Active Providers**:
- Profiles: Indefinite (while active)
- Agreements: Indefinite (while active)
- Credentials: Indefinite (while valid)

**Inactive Providers**:
- Agreements (terminated): 7 years (HIPAA requirement)
- Credentials: 7 years after inactivation
- Audit logs: 7 years minimum

**Deletion**:
- User-requested deletion: 30-day grace period, then hard delete
- Compliance logs: Never delete (permanent audit trail)

### Audit Logging
**What to Log**:
- All PHI access (read, write, delete)
- Authentication events (login, logout, failed attempts)
- Agreement creation/signature/termination
- Credential verification
- Compliance checks

**What NOT to Log**:
- Passwords (never log)
- Full PHI (log identifiers only, e.g., "profileId: 123")
- Sensitive personal data (SSN, financial info)

## Compliance Checks

### Pre-Agreement Creation
Reference: `ssot_rules.yaml` → `compliance_checks.before_agreement_creation`

**Required Checks**:
1. Verify all licenses active (not expired)
2. Verify malpractice coverage current
3. Verify state allows collaboration
4. Verify no expired credentials
5. Verify NPI numbers valid

**Log**: Emit RIS_COMPLIANCE log for each check

### Periodic Compliance
**Credential Expiry Check**: Monthly
- Scan all credentials for expiry within 90 days
- Send notifications at 90, 60, 30 days before expiry
- Block new agreements if credential expired

**License Status Check**: Quarterly
- Verify state licenses still active
- Check for disciplinary actions (if API available)

**Malpractice Coverage Check**: Annually
- Request updated malpractice certificate
- Verify coverage amounts meet requirements

## Deterministic Steps

### Every PLAN Must Specify
1. **Input validation**: What data is required and in what format
2. **Processing steps**: Exact logic, no ambiguity
3. **Output format**: What data is returned
4. **Error handling**: What happens if step fails
5. **Rollback procedure**: How to undo if needed

### Example: Compliant PLAN
```
STEP: Create collaboration agreement
INPUT:
  - physicianId: integer (validated, active profile)
  - npId: integer (validated, active profile)
  - agreementText: string (generated from template)
PROCESSING:
  1. Run pre-agreement compliance checks
  2. Verify both parties have signed consent
  3. Generate agreement with template v1.0
  4. Store in agreements table with status="draft"
  5. Emit RIS_CONTRACT log
OUTPUT:
  - agreementId: integer
  - status: "draft"
  - createdAt: timestamp
ERROR HANDLING:
  - If compliance check fails → return error, do not create agreement
  - If database write fails → rollback, emit RIS_ERROR log
ROLLBACK:
  - Delete draft agreement if subsequent step fails
```

## SOC2 Controls

### Security Controls
- [ ] Password hashing (bcrypt with salt)
- [ ] Session management (secure cookies, expiry)
- [ ] Rate limiting (prevent brute force)
- [ ] Input validation (prevent injection attacks)
- [ ] HTTPS enforcement (redirect HTTP → HTTPS)

### Availability Controls
- [ ] Health check endpoint (`/health`)
- [ ] Database connection pooling
- [ ] Error monitoring (Sentry, CloudWatch)
- [ ] Automated backups (daily RDS snapshots)

### Processing Integrity Controls
- [ ] Input validation schemas (Zod)
- [ ] Transaction isolation (database ACID)
- [ ] Idempotent API endpoints
- [ ] Data consistency checks

## Documentation for Auditors

### Required Artifacts
1. **Data Flow Diagrams**: Show PHI movement through system
2. **Access Control Matrix**: Who can access what
3. **Encryption Inventory**: What data is encrypted and how
4. **Audit Log Samples**: Demonstrate logging coverage
5. **Incident Response Plan**: How breaches are handled
6. **Business Associate Agreements**: With third-party services (AWS, etc.)

### Knowledge Guides
All compliance-related features must have knowledge guides:
- `kg-003-phi-handling.md`
- `kg-004-access-control.md`
- `kg-005-audit-logging.md`

## Related UGLs
- UGL-D (Execution Safety): Deterministic execution supports auditability
- UGL-F (Data Hygiene): PHI sanitization before logging
- UGL-K (RIS Logging): Audit trail creation
- UGL-L (Verification): Validate compliance checks passed
