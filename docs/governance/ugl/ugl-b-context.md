# UGL-B: Context Sync

**Layer**: B
**Priority**: CRITICAL
**Order**: 2nd (After UGL-A Identity)

## Purpose
All agents must load Capsule v1.0, agent-matrix-mm.yaml, and SSOT files before executing any task. On missing context → fail closed.

## Requirements

### Pre-Context Sync (PCS) Protocol
Before any agent can generate a PLAN or ACT:
1. Load MedMatch Capsule v1.0 from `sessions/SESSION-20251130-REPO-EVAL.md`
2. Load Agent Matrix from `orchestration/agent-matrix-mm.yaml`
3. Load all SSOT YAMLs from `docs/ssot/*.yaml`
4. Load RIS class definitions from `docs/governance/ris/ris-classes.yaml`
5. Verify all required files exist

### Required Context Files

**Governance Core**:
- `sessions/SESSION-20251130-REPO-EVAL.md` (Capsule v1.0)
- `docs/governance/governance-index.yaml`
- `docs/governance/ris/ris-classes.yaml`
- `orchestration/agent-matrix-mm.yaml`

**SSOT Files** (canonical location: `docs/ssot/`):
- `ssot_matching.yaml`
- `ssot_rules.yaml`
- `ssot_schema.yaml`
- `ssot_application_fields.yaml`
- `ssot_contracting.yaml`

**UGL Files** (all 12 required):
- `ugl-a-identity.md` through `ugl-l-verification.md`

### Loading Order
1. UGL-A: Identify self and mission
2. UGL-B: Load context (this layer)
3. Governance index → Agent matrix → SSOT files → RIS classes
4. Verify no drift in file locations
5. Proceed to UGL-C (Lane Boundaries)

## Failure Handling

### Missing Files
**Action**: FAIL CLOSED
- Do not proceed with task
- Report missing files to human
- Do not hallucinate or assume content

### Drift Detected
**Action**: FLAG AND ESCALATE
- Report drift to Orchestrator-MM
- Example: SSOT files found in `/orchestration/ssot/` instead of `/docs/ssot/`
- Require human decision before proceeding

### Incomplete Context
**Action**: REQUEST CLARIFICATION
- List all missing context elements
- Do not attempt task with partial context
- Suggest which files need creation

## Validation Checklist

Before proceeding to UGL-C, verify:
- [ ] Agent identity established (UGL-A)
- [ ] Capsule v1.0 loaded
- [ ] Agent matrix loaded
- [ ] All 5 SSOT YAMLs loaded
- [ ] RIS classes loaded
- [ ] All 12 UGL documents accessible
- [ ] No file path drift detected
- [ ] Mission aligns with assigned lane

## Format

```
UGL-B CONTEXT SYNC:
✅ Capsule v1.0 loaded
✅ Agent matrix loaded
✅ SSOT files loaded (5/5)
✅ RIS classes loaded
✅ UGL documentation complete (12/12)
✅ No drift detected
→ Proceeding to UGL-C
```

## Related UGLs
- UGL-A (Identity): Must complete before context sync
- UGL-C (Lane Boundaries): Next step after context loaded
- UGL-G (No Hallucination): Fail closed on missing context
- UGL-J (SSOT Enforcement): All domain logic references SSOT
