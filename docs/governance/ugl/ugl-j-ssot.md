# UGL-J: SSOT Enforcement

**Layer**: J
**Priority**: HIGH
**Order**: 10th (After UGL-A through UGL-I)

## Purpose
All domain logic must reference SSOT YAMLs. No hard-coded business rules. Single source of truth for all configuration.

## SSOT File Registry

### Canonical Location
**Path**: `docs/ssot/`

**Files**:
1. `ssot_matching.yaml` - Matching algorithm configuration
2. `ssot_rules.yaml` - Business rules and compliance
3. `ssot_schema.yaml` - Database schema reference
4. `ssot_application_fields.yaml` - Form fields and validation
5. `ssot_contracting.yaml` - Agreement generation rules

### File Ownership
**Reference**: `orchestration/agent-matrix-mm.yaml`

**Assignments**:
- `ssot_matching.yaml` → Backend-MM, Rules-MM
- `ssot_rules.yaml` → Rules-MM
- `ssot_schema.yaml` → DB-MM
- `ssot_application_fields.yaml` → Frontend-MM, Backend-MM
- `ssot_contracting.yaml` → Backend-MM, Rules-MM

## SSOT Reference Protocol

### Rule 1: No Hard-Coded Values
**Forbidden**:
```typescript
// BAD: Hard-coded scoring weights
const SPECIALTY_WEIGHT = 30;
const LOCATION_WEIGHT = 25;
```

**Required**:
```typescript
// GOOD: Load from SSOT
import { loadSSOT } from '@shared/ssot-loader';
const matchingConfig = loadSSOT('ssot_matching.yaml');
const SPECIALTY_WEIGHT = matchingConfig.scoring_weights.specialty_match;
```

### Rule 2: SSOT as Configuration
**Pattern**:
1. Load SSOT file at application start
2. Use configuration values throughout code
3. Never duplicate rules in code

**Example**:
```typescript
// server/services/matching.ts
import ssot_matching from '@docs/ssot/ssot_matching.yaml';

function calculateSpecialtyScore(p1, p2) {
  if (p1.specialty === p2.specialty) {
    return ssot_matching.scoring_rules.specialty_match.exact_match; // 30
  }
  // ... other rules from SSOT
}
```

### Rule 3: Update SSOT, Not Code
**When business rule changes**:
1. Update SSOT YAML file
2. Code automatically uses new values
3. No code changes needed (unless logic changes)

**Example**:
```
Business Request: "Increase specialty weight to 35"
Action: Edit ssot_matching.yaml → specialty_match: 35
Result: All matching calculations use new weight
No code changes required
```

## SSOT Structure

### Matching Rules
**File**: `ssot_matching.yaml`

**Contents**:
- Scoring weights (0-100 point system)
- Scoring rules (exact match, partial match, no match)
- Match thresholds (excellent, good, fair, poor)
- Filters (required, optional)
- Expiry settings

**Usage**:
- Backend-MM: Matching algorithm implementation
- Rules-MM: Eligibility checks
- Frontend-MM: Display match scores

### Business Rules
**File**: `ssot_rules.yaml`

**Contents**:
- State collaboration rules (50-state matrix)
- Credential requirements
- Expiry thresholds
- Agreement requirements
- Compliance checks
- Data retention policies

**Usage**:
- Rules-MM: Compliance logic
- Backend-MM: Agreement generation
- Frontend-MM: Form validation hints

### Schema Reference
**File**: `ssot_schema.yaml`

**Contents**:
- Table definitions
- Field types and constraints
- Foreign keys
- Indexes
- Migration strategy

**Usage**:
- DB-MM: Schema design validation
- Backend-MM: Understanding data model
- Frontend-MM: Form field mapping

### Application Fields
**File**: `ssot_application_fields.yaml`

**Contents**:
- Field definitions
- Validation rules (regex, min/max, required)
- Error messages
- Enum options
- Cross-field validation

**Usage**:
- Frontend-MM: Form rendering and validation
- Backend-MM: Server-side validation
- QA-MM: Test case generation

### Contracting Rules
**File**: `ssot_contracting.yaml`

**Contents**:
- Agreement template versions
- Required sections
- State-specific clauses
- Lifecycle states
- Signature requirements
- PDF generation settings

**Usage**:
- Backend-MM: Agreement generation
- Rules-MM: Compliance checks
- Frontend-MM: Agreement display

## SSOT Loading

### At Application Start
**Pattern**:
```typescript
// server/config/ssot.ts
import fs from 'fs';
import yaml from 'yaml';

export function loadSSOT(filename: string) {
  const path = `docs/ssot/${filename}`;
  const content = fs.readFileSync(path, 'utf8');
  return yaml.parse(content);
}

// Load all SSOT files
export const SSOT = {
  matching: loadSSOT('ssot_matching.yaml'),
  rules: loadSSOT('ssot_rules.yaml'),
  schema: loadSSOT('ssot_schema.yaml'),
  fields: loadSSOT('ssot_application_fields.yaml'),
  contracting: loadSSOT('ssot_contracting.yaml'),
};
```

### In Code
**Usage**:
```typescript
import { SSOT } from '@server/config/ssot';

// Use scoring weights
const score = SSOT.matching.scoring_weights.specialty_match;

// Use state rules
const fullPracticeStates = SSOT.rules.state_collaboration_rules.full_practice_authority;

// Use validation rules
const npiPattern = SSOT.fields.profile_fields.basic_info.npiNumber.pattern;
```

## SSOT Validation

### Pre-Deployment Check
**Ensure**:
- All SSOT files are valid YAML
- No duplicate keys
- All references in code exist in SSOT
- Versioning is consistent

### Example Validation Script
```typescript
// scripts/validate-ssot.ts
import { loadSSOT } from '@server/config/ssot';

try {
  const ssot = {
    matching: loadSSOT('ssot_matching.yaml'),
    rules: loadSSOT('ssot_rules.yaml'),
    schema: loadSSOT('ssot_schema.yaml'),
    fields: loadSSOT('ssot_application_fields.yaml'),
    contracting: loadSSOT('ssot_contracting.yaml'),
  };
  console.log('✅ All SSOT files valid');
} catch (error) {
  console.error('❌ SSOT validation failed:', error);
  process.exit(1);
}
```

## SSOT Updates

### Update Protocol
1. **Identify Change**: Business rule or requirement changed
2. **Locate SSOT File**: Which file contains this rule?
3. **Edit SSOT**: Update YAML with new values
4. **Verify Code**: Ensure code references SSOT (not hard-coded)
5. **Test**: Confirm new values are used
6. **Emit RIS Log**: Document SSOT change

### Example RIS Log for SSOT Update
```json
{
  "ris_class": "RIS_RULE",
  "ris_id": "RULE-20251130-SSOT-001",
  "actor": "Rules-MM",
  "context": "Business requirement changed specialty scoring weight",
  "intent": "Increase specialty match importance in algorithm",
  "action": "Updated ssot_matching.yaml: specialty_match 30→35",
  "signal": "SUCCESS: SSOT updated",
  "followup": "Matching algorithm now uses new weight"
}
```

## Drift Detection

### SSOT Drift
**Definition**: Code duplicates or contradicts SSOT

**Examples**:
- Hard-coded value differs from SSOT
- Logic implemented without SSOT reference
- SSOT file exists but code doesn't use it

**Action**: Flag as governance violation, require correction

### Example Drift
```typescript
// CODE (WRONG):
const MIN_MATCH_SCORE = 50; // Hard-coded

// SSOT:
minimum_score_to_display: 40

// DRIFT DETECTED: Code uses 50, SSOT says 40
// RESOLUTION: Update code to reference SSOT
```

## Related UGLs
- UGL-B (Context Sync): Load all SSOT files
- UGL-C (Lane Boundaries): SSOT ownership per lane
- UGL-G (No Hallucination): Don't invent rules, check SSOT
- UGL-I (Knowledge Capture): KGs complement SSOT
- UGL-L (Verification): Verify code matches SSOT
