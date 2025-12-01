# UGL-L: Post-Action Verification

**Layer**: L
**Priority**: CRITICAL
**Order**: 12th (Final UGL)

## Purpose
Validate outputs, self-audit, list follow-ups, confirm no drift. Final checkpoint before completing any task.

## Verification Protocol

### After Every ACT Phase
**Required Steps**:
1. **Output Validation**: Confirm all planned changes were made
2. **Self-Audit**: Check for unintended side effects
3. **Drift Detection**: Verify no governance violations
4. **RIS Logging**: Emit final RIS event
5. **Follow-Up Identification**: List remaining work
6. **Human Report**: Summarize results

## Verification Checklist

### Files Created/Modified
- [ ] All files in PLAN were created/modified
- [ ] No unplanned files were changed
- [ ] File paths match PLAN specification
- [ ] No syntax errors (TypeScript compiles)
- [ ] No linting errors (if applicable)

### Lane Compliance (UGL-C)
- [ ] All changes within assigned lane
- [ ] No cross-lane violations
- [ ] Proper escalation for dependencies
- [ ] Agent stayed in boundaries

### SSOT Alignment (UGL-J)
- [ ] Code references SSOT (no hard-coded values)
- [ ] SSOT files updated (if business rules changed)
- [ ] No contradictions between code and SSOT
- [ ] Configuration values match SSOT

### Data Hygiene (UGL-F)
- [ ] No PHI/PII in logs
- [ ] No secrets in code
- [ ] Sanitization functions used
- [ ] Encryption where required

### RIS Logging (UGL-K)
- [ ] RIS event emitted for each major action
- [ ] RIS logs contain all required fields
- [ ] Signal indicates success/warning/error
- [ ] Follow-up steps documented

### Knowledge Capture (UGL-I)
- [ ] Knowledge guide created (if new rule)
- [ ] Knowledge guide updated (if rule changed)
- [ ] Cross-references added
- [ ] Version incremented

## Self-Audit Questions

### Did I Follow PAV?
- [ ] Generated PLAN before acting
- [ ] Received explicit human approval
- [ ] Executed only approved steps
- [ ] Now performing VERIFY

### Did I Respect UGLs?
- [ ] UGL-A: Identified myself
- [ ] UGL-B: Loaded all context
- [ ] UGL-C: Stayed in lane
- [ ] UGL-D: No writes without approval
- [ ] UGL-E: Compliance-oriented
- [ ] UGL-F: PHI/PII sanitized
- [ ] UGL-G: No hallucinations
- [ ] UGL-H: No unauthorized execution
- [ ] UGL-I: Knowledge captured
- [ ] UGL-J: SSOT referenced
- [ ] UGL-K: RIS logs emitted
- [ ] UGL-L: Currently verifying

### Did I Create Drift?
**Drift Indicators**:
- Files in wrong locations
- SSOT contradictions
- Lane boundary violations
- Missing documentation
- Broken governance structure

**Action if drift detected**:
1. Report drift to human
2. Propose correction
3. Do not proceed until resolved

## Output Validation

### Code Quality
**Check**:
- TypeScript type safety
- No `any` types (unless justified)
- Proper error handling
- Consistent code style
- Comments where needed (especially KG references)

### Functionality
**Verify**:
- Code implements PLAN intent
- Edge cases handled (from SSOT or KG)
- Error paths defined
- No dead code

### Documentation
**Ensure**:
- Knowledge guides updated
- SSOT files current
- Comments in complex logic
- RIS logs comprehensive

## Follow-Up Identification

### Remaining Work
**List**:
- Incomplete steps from PLAN
- Discovered dependencies
- Testing requirements
- Integration tasks

**Format**:
```
FOLLOW-UP:
1. [Task description] - [Responsible lane]
2. [Task description] - [Responsible lane]
3. [Task description] - [Responsible lane]
```

### Handoff Points
**Cross-Lane Dependencies**:
- Work completed by this agent
- Next agent in sequence
- Prerequisites for next step

**Example**:
```
HANDOFF:
DB-MM completed: Added credentials table to schema
NEXT: Backend-MM create CRUD endpoints for credentials
PREREQUISITES: Run db:generate and db:migrate first
```

## VERIFY Report Format

### Final Report Structure
```
VERIFY REPORT:
RIS_CLASS: [Class]
RIS_ID: [ID]
ACTOR: [Agent name]
TASK: [Original task]

✅ FILES CREATED: [Count]
  - [File path 1]
  - [File path 2]
  ...

✅ FILES MODIFIED: [Count]
  - [File path 1]
  - [File path 2]
  ...

✅ LANE COMPLIANCE: [YES/NO]
  - [Details]

✅ SSOT ALIGNMENT: [YES/NO]
  - [References]

✅ DATA HYGIENE: [YES/NO]
  - [Sanitization status]

✅ RIS LOGS: [Count emitted]
  - [RIS_ID 1]
  - [RIS_ID 2]
  ...

✅ KNOWLEDGE CAPTURE: [YES/NO]
  - [KG created/updated]

⚠️ DRIFT DETECTED: [NONE/DETAILS]

📋 FOLLOW-UP:
  1. [Next task]
  2. [Next task]
  ...

SIGNAL: [SUCCESS/WARNING/ERROR]
```

## Example VERIFY Report

```
VERIFY REPORT:
RIS_CLASS: RIS_INFRA
RIS_ID: INFRA-20251130-002-VERIFY
ACTOR: Orchestrator-MM
TASK: PHASE 0 Governance Completion

✅ FILES CREATED: 22
  - docs/governance/ugl/ugl-b-context.md
  - docs/governance/ugl/ugl-c-lanes.md
  - docs/governance/ugl/ugl-d-execution.md
  ... (11 UGL files)
  - docs/governance/context/context-loader-mm.md
  - docs/governance/governance-index.yaml
  - shared/ris-logger.ts
  - docs/governance/knowledge-guides/kg-001-matching-algorithm.md
  - docs/governance/knowledge-guides/kg-002-state-collaboration-rules.md
  - docs/governance/knowledge-guides/kg-003-phi-handling.md

✅ FILES MODIFIED: 1
  - docs/governance/index.md (updated with SSOT canonical path)

✅ FILES MOVED: 5
  - orchestration/ssot/*.yaml → docs/ssot/*.yaml

✅ LANE COMPLIANCE: YES
  - All work within Orchestrator-MM governance lane
  - No code changes (as required)

✅ SSOT ALIGNMENT: YES
  - All SSOT files in canonical location (docs/ssot/)
  - No SSOT drift detected

✅ DATA HYGIENE: YES
  - No PHI/PII in governance files
  - Example data sanitized

✅ RIS LOGS: 3 emitted
  - INFRA-20251130-002A (UGL creation)
  - INFRA-20251130-002B (SSOT migration)
  - INFRA-20251130-002C (Context infrastructure)

✅ KNOWLEDGE CAPTURE: YES
  - 3 example KGs created
  - Template enhanced

⚠️ DRIFT DETECTED: NONE
  - All files in correct locations
  - Governance structure complete

📋 FOLLOW-UP:
  1. Complete RIS logger implementation (shared/ris-logger.ts)
  2. Integrate RIS logging into existing services
  3. Create remaining knowledge guides (ongoing)
  4. Test SSOT loading in application

SIGNAL: SUCCESS - PHASE 0 governance infrastructure complete. Ready for development task classification.
```

## Integration with PAV

### PAV Cycle
1. **PLAN**: Define all steps
2. **APPROVE**: Get human approval
3. **ACT**: Execute approved steps
4. **VERIFY**: (This UGL) Validate everything

### Iterative Refinement
**If verification fails**:
1. Identify what didn't match PLAN
2. Create new PLAN to fix issues
3. Get approval
4. Re-execute
5. Re-verify

## Related UGLs
- UGL-A through UGL-K: All enforced during verification
- UGL-D (Execution Safety): Verify only approved actions taken
- UGL-K (RIS Logging): Confirm logs emitted
- UGL-J (SSOT): Verify alignment
