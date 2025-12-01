# MedMatch Context Loader

**Version**: 1.0
**Last Updated**: 2025-11-30
**Owner**: Orchestrator-MM

## Purpose
Pre-Context Sync (PCS) protocol for all MedMatch agents. Defines loading order, required files, and failure handling.

## Required Files Checklist

### Governance Core
- [ ] `sessions/SESSION-20251130-REPO-EVAL.md` (Capsule v1.0)
- [ ] `docs/governance/governance-index.yaml`
- [ ] `docs/governance/ris/ris-classes.yaml`
- [ ] `orchestration/agent-matrix-mm.yaml`

### UGL Documentation (All 12 Required)
- [ ] `docs/governance/ugl/ugl-a-identity.md`
- [ ] `docs/governance/ugl/ugl-b-context.md`
- [ ] `docs/governance/ugl/ugl-c-lanes.md`
- [ ] `docs/governance/ugl/ugl-d-execution.md`
- [ ] `docs/governance/ugl/ugl-e-compliance.md`
- [ ] `docs/governance/ugl/ugl-f-data-hygiene.md`
- [ ] `docs/governance/ugl/ugl-g-no-hallucination.md`
- [ ] `docs/governance/ugl/ugl-h-forbidden-env.md`
- [ ] `docs/governance/ugl/ugl-i-knowledge-capture.md`
- [ ] `docs/governance/ugl/ugl-j-ssot.md`
- [ ] `docs/governance/ugl/ugl-k-ris-logging.md`
- [ ] `docs/governance/ugl/ugl-l-verification.md`

### SSOT Files (Canonical Location: `docs/ssot/`)
- [ ] `docs/ssot/ssot_matching.yaml`
- [ ] `docs/ssot/ssot_rules.yaml`
- [ ] `docs/ssot/ssot_schema.yaml`
- [ ] `docs/ssot/ssot_application_fields.yaml`
- [ ] `docs/ssot/ssot_contracting.yaml`

## Loading Order

### Phase 1: Agent Identity (UGL-A)
```
AGENT: [Name]-MM
LANE: [Domain]
MISSION: [Responsibility]
TASK: [Current request]
```

### Phase 2: Context Sync (UGL-B)
**Order**:
1. Load Capsule v1.0 (`sessions/SESSION-20251130-REPO-EVAL.md`)
2. Load Governance Index (`docs/governance/governance-index.yaml`)
3. Load Agent Matrix (`orchestration/agent-matrix-mm.yaml`)
4. Load RIS Classes (`docs/governance/ris/ris-classes.yaml`)
5. Load all 12 UGL documents
6. Load all 5 SSOT YAML files

### Phase 3: Verification
**Checks**:
- [ ] All required files loaded
- [ ] No file path drift detected
- [ ] Agent lane matches task domain
- [ ] SSOT files in canonical location

### Phase 4: Proceed to Task
**If all checks pass** → UGL-C (Lane Boundaries)
**If checks fail** → FAIL CLOSED, report to human

## PCS Execution Protocol

### Step 1: File Existence Check
```typescript
const requiredFiles = [
  'sessions/SESSION-20251130-REPO-EVAL.md',
  'docs/governance/governance-index.yaml',
  'docs/governance/ris/ris-classes.yaml',
  'orchestration/agent-matrix-mm.yaml',
  // ... all UGL and SSOT files
];

for (const file of requiredFiles) {
  if (!fileExists(file)) {
    throw new Error(`PCS FAILED: Missing required file: ${file}`);
  }
}
```

### Step 2: Content Loading
```typescript
// Load Capsule
const capsule = readFile('sessions/SESSION-20251130-REPO-EVAL.md');

// Load governance index
const govIndex = yaml.parse(readFile('docs/governance/governance-index.yaml'));

// Load agent matrix
const agentMatrix = yaml.parse(readFile('orchestration/agent-matrix-mm.yaml'));

// Load RIS classes
const risClasses = yaml.parse(readFile('docs/governance/ris/ris-classes.yaml'));

// Load SSOT files
const ssot = {
  matching: yaml.parse(readFile('docs/ssot/ssot_matching.yaml')),
  rules: yaml.parse(readFile('docs/ssot/ssot_rules.yaml')),
  schema: yaml.parse(readFile('docs/ssot/ssot_schema.yaml')),
  fields: yaml.parse(readFile('docs/ssot/ssot_application_fields.yaml')),
  contracting: yaml.parse(readFile('docs/ssot/ssot_contracting.yaml')),
};
```

### Step 3: Drift Detection
```typescript
// Check SSOT location
const ssotFiles = glob('orchestration/ssot/*.yaml');
if (ssotFiles.length > 0) {
  throw new Error('DRIFT: SSOT files found in /orchestration/ssot/ instead of /docs/ssot/');
}

// Check UGL completeness
const uglFiles = glob('docs/governance/ugl/ugl-*.md');
if (uglFiles.length < 12) {
  throw new Error(`DRIFT: Only ${uglFiles.length}/12 UGL files found`);
}
```

### Step 4: Success Confirmation
```
UGL-B CONTEXT SYNC: ✅ COMPLETE
Capsule v1.0 loaded
Agent matrix loaded
SSOT files loaded (5/5)
RIS classes loaded
UGL documentation complete (12/12)
No drift detected
→ Proceeding to UGL-C (Lane Boundaries)
```

## Failure Handling

### Missing Files
**Action**: FAIL CLOSED
**Output**:
```
PCS FAILED: Missing Required Files
NOT FOUND:
  - [file path 1]
  - [file path 2]
RESOLUTION: Create missing files or check file paths
CANNOT PROCEED: Task execution blocked until context complete
```

### Drift Detected
**Action**: FLAG AND ESCALATE
**Output**:
```
DRIFT DETECTED: SSOT Location Mismatch
EXPECTED: docs/ssot/*.yaml
FOUND: orchestration/ssot/*.yaml
RESOLUTION: Move files to canonical location
CANNOT PROCEED: Task execution blocked until drift resolved
```

### Incomplete Context
**Action**: REQUEST CLARIFICATION
**Output**:
```
INCOMPLETE CONTEXT: UGL Documentation
FOUND: 8/12 UGL files
MISSING: ugl-i, ugl-j, ugl-k, ugl-l
RESOLUTION: Complete UGL documentation
CANNOT PROCEED: Governance cannot be enforced without all UGLs
```

## Context Refresh

### When to Reload
**Triggers**:
1. SSOT file updated
2. Governance rules changed
3. Agent matrix modified
4. Long-running session (every 10 tasks)

### Refresh Protocol
```
CONTEXT REFRESH TRIGGERED
REASON: [Why refresh needed]
RELOADING:
  - SSOT files
  - Governance index
  - Agent matrix
  - RIS classes
VERIFY: No new drift introduced
COMPLETE: Context refreshed, proceeding with task
```

## Context Summary Format

### After Successful PCS
```
CONTEXT LOADED:
✅ Capsule: MedMatch v1.0
✅ Agent: [Name]-MM in [Lane] lane
✅ SSOT: 5 files loaded
  - Matching rules
  - Business rules
  - Schema reference
  - Application fields
  - Contracting rules
✅ Governance: 12 UGLs enforced
✅ RIS Classes: 11 classes available
✅ Drift: None detected

READY FOR: PLAN generation
```

## Integration with UGL-B

**This document implements UGL-B requirements**:
- Defines PCS protocol
- Lists all required files
- Specifies loading order
- Handles failure cases
- Enforces fail-closed principle

## Related Documents
- `docs/governance/ugl/ugl-b-context.md` (UGL-B specification)
- `docs/governance/governance-index.yaml` (Governance manifest)
- `docs/governance/ris/ris-classes.yaml` (RIS class definitions)
- `orchestration/agent-matrix-mm.yaml` (Agent lane assignments)
