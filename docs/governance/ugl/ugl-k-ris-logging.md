# UGL-K: RIS Logging

**Layer**: K
**Priority**: HIGH
**Order**: 11th (After UGL-A through UGL-J)

## Purpose
Every action logged with RIS_CLASS, RIS_ID, summary. Create audit trail for all governance decisions and code changes.

## RIS Event Structure

### Required Fields
```json
{
  "ris_class": "RIS_[CLASS]",
  "ris_id": "[CLASS]-YYYYMMDD-NNN",
  "timestamp": "ISO 8601 timestamp",
  "actor": "[Agent-Name]",
  "context": "What triggered this event",
  "intent": "What you're trying to accomplish",
  "action": "What you actually did",
  "signal": "SUCCESS/WARNING/ERROR + key metrics",
  "followup": "Next steps or dependencies"
}
```

### RIS Classes
**Reference**: `docs/governance/ris/ris-classes.yaml`

**Available Classes**:
- `RIS_MATCH` - Matching algorithm logic
- `RIS_APP` - Application ingestion, profile creation
- `RIS_CONTRACT` - Collaboration agreements
- `RIS_PARSER` - Parsing, validation, OCR
- `RIS_RULE` - Business rule decisions
- `RIS_UI` - User-facing elements
- `RIS_INFRA` - Infrastructure decisions
- `RIS_DB` - Schema decisions
- `RIS_AI` - Model selection, inference
- `RIS_AUTH` - Authentication, authorization
- `RIS_COMPLIANCE` - HIPAA, SOC2, audit logging

## RIS Logger Module

### Location
**File**: `shared/ris-logger.ts`

### Usage
```typescript
import { logRIS } from '@shared/ris-logger';

logRIS({
  ris_class: "RIS_MATCH",
  ris_id: "MATCH-20251130-001",
  timestamp: new Date().toISOString(),
  actor: "Backend-MM",
  context: "Enhanced matching algorithm",
  intent: "Implement 100-point scoring",
  action: "Created server/services/matching.ts",
  signal: "SUCCESS: 100-point algorithm implemented",
  followup: "Requires QA testing"
});
```

### Log Storage
**Format**: JSON Lines (`.jsonl`)
**Location**: `sessions/ris-logs/YYYYMMDD.jsonl`
**Rotation**: Daily (new file per day)
**Retention**: Permanent (never delete)

## When to Log

### Always Log
**Events**:
1. File creation/modification
2. Database schema changes
3. New feature implementation
4. Business rule updates
5. SSOT file changes
6. Governance decision
7. Cross-lane coordination
8. Error or failure

### Example Scenarios

#### File Creation
```json
{
  "ris_class": "RIS_AUTH",
  "ris_id": "AUTH-20251130-001",
  "timestamp": "2025-11-30T10:00:00Z",
  "actor": "Security-MM",
  "context": "Implement password hashing",
  "intent": "Secure user authentication",
  "action": "Created server/auth/utils.ts with bcrypt hashing",
  "signal": "SUCCESS: Password hashing implemented",
  "followup": "Integrate into signup/login routes"
}
```

#### Schema Change
```json
{
  "ris_class": "RIS_DB",
  "ris_id": "DB-20251130-001",
  "timestamp": "2025-11-30T11:00:00Z",
  "actor": "DB-MM",
  "context": "Add credentials table for license tracking",
  "intent": "Store credential documents separately from profiles",
  "action": "Added credentials table to shared/schema.ts",
  "signal": "SUCCESS: Table defined with 10 fields",
  "followup": "Run db:generate to create migration"
}
```

#### Business Rule Update
```json
{
  "ris_class": "RIS_RULE",
  "ris_id": "RULE-20251130-001",
  "timestamp": "2025-11-30T12:00:00Z",
  "actor": "Rules-MM",
  "context": "Business requirement changed scoring weights",
  "intent": "Increase specialty match importance",
  "action": "Updated ssot_matching.yaml: specialty_match 30→35",
  "signal": "SUCCESS: SSOT updated",
  "followup": "No code changes needed (SSOT-driven)"
}
```

#### Error/Failure
```json
{
  "ris_class": "RIS_INFRA",
  "ris_id": "INFRA-20251130-ERR-001",
  "timestamp": "2025-11-30T13:00:00Z",
  "actor": "Infra-MM",
  "context": "Attempted Docker build",
  "intent": "Create production container image",
  "action": "Ran docker build command",
  "signal": "ERROR: Build failed - missing dependency",
  "followup": "Added missing package to Dockerfile, retry needed"
}
```

## RIS ID Format

### Structure
```
[CLASS]-YYYYMMDD-[NNN]
```

**Components**:
- `CLASS`: RIS class abbreviation (e.g., MATCH, AUTH, DB)
- `YYYYMMDD`: Date of event
- `NNN`: Sequential number (001, 002, 003)

**Examples**:
- `MATCH-20251130-001`
- `AUTH-20251130-002`
- `DB-20251130-001`
- `INFRA-20251130-ERR-001` (error events)

### Uniqueness
**Ensure unique IDs**:
- Increment counter per class per day
- Reset to 001 each day
- Use ERR suffix for errors

## Signal Patterns

### Success
```
"signal": "SUCCESS: [Brief description of result]"
```

**Examples**:
- `"SUCCESS: File created with 150 lines"`
- `"SUCCESS: 5 SSOT files migrated"`
- `"SUCCESS: All tests passed"`

### Warning
```
"signal": "WARNING: [Issue detected, non-fatal]"
```

**Examples**:
- `"WARNING: Deprecated pattern detected in code"`
- `"WARNING: SSOT file missing optional field"`
- `"WARNING: Performance below threshold"`

### Error
```
"signal": "ERROR: [What failed and why]"
```

**Examples**:
- `"ERROR: File write failed - permission denied"`
- `"ERROR: Database connection timeout"`
- `"ERROR: SSOT validation failed - invalid YAML"`

## Querying RIS Logs

### By Date
```bash
cat sessions/ris-logs/20251130.jsonl | jq '.'
```

### By Class
```bash
cat sessions/ris-logs/*.jsonl | jq 'select(.ris_class == "RIS_MATCH")'
```

### By Actor
```bash
cat sessions/ris-logs/*.jsonl | jq 'select(.actor == "Backend-MM")'
```

### By Signal
```bash
cat sessions/ris-logs/*.jsonl | jq 'select(.signal | contains("ERROR"))'
```

## Integration with Governance

### Pre-Context Sync (UGL-B)
**Load recent RIS logs** to understand:
- What work was recently done
- Which agents were active
- Any errors or warnings

### Post-Action Verification (UGL-L)
**Check RIS logs** to confirm:
- Action was logged
- Signal indicates success
- No drift detected

### Knowledge Capture (UGL-I)
**Reference RIS events** in knowledge guides:
- Link KG to RIS_ID
- Track rule evolution
- Document decision history

## Compliance and Audit

### HIPAA Audit Trail
**RIS logs provide**:
- Who accessed what data
- When changes were made
- Why changes occurred
- What the result was

**Example Audit Query**:
"Show all credential verification events in November 2025"
```bash
cat sessions/ris-logs/202511*.jsonl | jq 'select(.ris_class == "RIS_PARSER" or .ris_class == "RIS_RULE") | select(.context | contains("credential"))'
```

### SOC2 Compliance
**RIS logs demonstrate**:
- Change management process
- Security controls
- Access logging
- Incident tracking

## Related UGLs
- UGL-A (Identity): Actor field in RIS log
- UGL-D (Execution Safety): Log all write operations
- UGL-E (Compliance): Audit trail requirement
- UGL-I (Knowledge Capture): Link RIS to KGs
- UGL-L (Verification): Check RIS logs post-action
