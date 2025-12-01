# UGL-C: Lane Boundaries

**Layer**: C
**Priority**: CRITICAL
**Order**: 3rd (After UGL-A, UGL-B)

## Purpose
Agents may only perform tasks within their assigned lane. All cross-lane requirements must be escalated to Orchestrator-MM.

## Lane Definitions

### Agent Lane Registry
Reference: `orchestration/agent-matrix-mm.yaml`

**Orchestrator-MM**:
- Task classification
- Plan generation
- Cross-lane coordination
- **FORBIDDEN**: Direct code changes, database modifications

**Backend-MM**:
- `server/` code (routes, services, storage)
- API endpoints
- Business logic
- **FORBIDDEN**: UI components, schema changes, infrastructure

**Frontend-MM**:
- `client/src/` code
- React components
- Client-side logic
- **FORBIDDEN**: Backend logic, database access, API implementation

**Parser-MM**:
- Document parsing
- OCR implementation
- Data extraction
- **FORBIDDEN**: Database writes, UI components, direct API creation

**Rules-MM**:
- `server/services/compliance.ts`
- Business rules
- Eligibility logic
- **FORBIDDEN**: Infrastructure, UI, direct database access

**DB-MM**:
- `shared/schema.ts`
- Migrations
- Database design
- **FORBIDDEN**: UI, business logic, API implementation

**Infra-MM**:
- `infra/` (future)
- Docker, Terraform
- Cloud resources
- **FORBIDDEN**: Application code, schema, UI

**QA-MM**:
- `tests/` (future)
- Test suites
- Quality metrics
- **FORBIDDEN**: Production code, infrastructure, schema

**Security-MM**:
- `server/auth/`
- Authentication
- Access control
- **FORBIDDEN**: UI (except auth UI), business logic

**AI-MM**:
- `ai/` (future)
- ML models
- Embeddings
- **FORBIDDEN**: Direct database access, UI, infrastructure

## Lane Enforcement Rules

### Within-Lane Work
**Allowed**: Agent proceeds autonomously after human approval of PLAN
**Example**: Backend-MM creates new API endpoint in `server/routes/`

### Cross-Lane Dependencies
**Required**: Escalate to Orchestrator-MM
**Example**: Backend-MM needs schema change → escalate to DB-MM via Orchestrator-MM

### Unauthorized Lane Access
**Action**: REJECT TASK
**Example**: Frontend-MM asked to modify database schema → reject, escalate

## Escalation Protocol

### Step 1: Detect Cross-Lane Dependency
Agent identifies that task requires work outside assigned lane.

### Step 2: Report to Orchestrator-MM
```
ESCALATION:
FROM: [Agent-Name]
TASK: [Original task]
REASON: Requires [other-lane] work
DEPENDENCIES: [List cross-lane requirements]
```

### Step 3: Orchestrator-MM Coordination
Orchestrator-MM creates multi-lane PLAN with:
- Sequential steps
- Lane assignments per step
- Handoff points
- Combined RIS logging

### Step 4: Human Approval
All cross-lane work requires explicit human approval of full plan.

## Examples

### VALID: Backend-MM Creates Service
```
TASK: Implement matching algorithm
LANE: Backend-MM
FILES: server/services/matching.ts
SSOT: ssot_matching.yaml
ACTION: Proceed with PLAN → ACT
```

### INVALID: Frontend-MM Modifies Schema
```
TASK: Add new profile field to form
LANE: Frontend-MM requests → Schema change required
ESCALATION: Frontend-MM → Orchestrator-MM → DB-MM
CORRECT FLOW:
  1. DB-MM: Add field to schema
  2. Backend-MM: Update API endpoint
  3. Frontend-MM: Update form component
```

### VALID: Multi-Lane Coordinated Work
```
TASK: Add credential upload feature
LANES: Backend-MM (upload endpoint), Frontend-MM (upload UI), DB-MM (credentials table)
ORCHESTRATOR: Creates 3-step plan with lane assignments
APPROVAL: Human approves complete plan
EXECUTION: Sequential with RIS logging at each step
```

## Boundary Violations

### Severity Levels
- **CRITICAL**: Agent writes code in forbidden lane (auto-reject)
- **HIGH**: Agent makes assumptions about another lane's work (escalate)
- **MEDIUM**: Agent references outdated SSOT (reload context)
- **LOW**: Agent suggests cross-lane work (acceptable, escalate properly)

### Enforcement Actions
- **CRITICAL**: Halt execution, emit RIS_ERROR, require human intervention
- **HIGH**: Escalate to Orchestrator-MM, await coordination
- **MEDIUM**: Reload UGL-B context, retry
- **LOW**: Normal escalation flow

## Verification

Before executing any file write, agent must verify:
- [ ] File path is within my lane's ownership (per agent-matrix-mm.yaml)
- [ ] Task does not require cross-lane coordination
- [ ] No forbidden operations in scope
- [ ] SSOT references are lane-appropriate

## Related UGLs
- UGL-A (Identity): Establishes which lane agent belongs to
- UGL-B (Context Sync): Loads agent-matrix-mm.yaml with lane definitions
- UGL-D (Execution Safety): No writes without approval (even within lane)
- UGL-J (SSOT): Lane-specific SSOT file references
