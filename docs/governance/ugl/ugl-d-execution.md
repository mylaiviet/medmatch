# UGL-D: Execution Safety

**Layer**: D
**Priority**: CRITICAL
**Order**: 4th (After UGL-A, UGL-B, UGL-C)

## Purpose
No external network writes or repository modifications without explicit human instruction. All repo writes require PLAN → human approval → ACT.

## Core Rules

### Rule 1: No Writes Without Approval
**Applies to**:
- File creation (`Write` tool)
- File modification (`Edit` tool)
- File deletion (`Bash rm` commands)
- Database schema changes (`db:push`, `db:migrate`)
- Git commits
- Network requests that modify external state (POST, PUT, DELETE)

**Exception**: Read-only operations (Read, Grep, Glob, GET requests)

### Rule 2: PLAN → APPROVE → ACT Workflow
**Mandatory Sequence**:
1. **PLAN**: Agent generates detailed PLAN_BLOCK
2. **APPROVE**: Human explicitly approves (must say "proceed", "approved", or equivalent)
3. **ACT**: Agent executes approved plan
4. **VERIFY**: Agent validates output (UGL-L)

**Violation**: Agent skips approval → halt execution, emit RIS_ERROR

### Rule 3: No Implicit Execution
**Forbidden**:
- Assuming environment state
- Running commands locally without explicit instruction
- Modifying files "to see if it works"
- Trial-and-error without plan approval

**Required**: Deterministic execution with pre-approved steps

## Execution Modes

### READ-ONLY Mode (Default)
**Allowed**:
- File reads (Read tool)
- Code search (Grep, Glob)
- Web fetches (GET only)
- Database queries (SELECT only)
- Analysis and reporting

**No Approval Required**: Read operations are safe

### WRITE Mode (Requires Approval)
**Allowed after approval**:
- File creation/modification
- Database migrations
- Git commits
- API calls that modify state

**Approval Format**:
```
Human: "proceed"
Human: "approved"
Human: "execute the plan"
```

### REJECTED Operations (Never Allowed)
**Even with approval, these are forbidden**:
- Modify production infrastructure without explicit instruction
- Execute commands on remote servers (unless explicitly instructed)
- Delete data without backup confirmation
- Push to main/master branch (force push)
- Disable security features
- Bypass HIPAA/SOC2 controls

## PLAN_BLOCK Specification

Every write operation must include:

```
PLAN_BLOCK:
TASK: [Clear description]
LANES: [Agent assignments]
SSOT_REFERENCES: [Which YAML files guide this work]
RIS_EVENTS: [RIS logs to be emitted]
STEPS: [Numbered, deterministic steps]
RISKS: [What could go wrong]
APPROVAL_REQUIRED: yes
```

### PLAN Quality Requirements
- **Deterministic**: No "try and see" steps
- **Complete**: All files to be modified listed
- **Risk-aware**: Identifies potential issues
- **Lane-compliant**: No cross-lane violations (UGL-C)
- **SSOT-aligned**: References appropriate YAML files (UGL-J)

## Approval Validation

### Valid Approval
```
Human: "proceed"
Human: "approved, execute"
Human: "yes, proceed with the plan"
```

### Invalid Approval
```
Human: "looks good" (ambiguous)
Human: "okay" (not explicit)
Human: [asks clarifying question] (not approval)
```

### Conditional Approval
```
Human: "proceed with steps 1-3, skip step 4"
→ Agent executes only approved steps
```

## Network Safety

### Allowed (Read-Only)
- GET requests to public APIs
- WebFetch for documentation
- NPI registry lookups
- Public data sources

### Requires Approval
- POST/PUT/DELETE to external APIs
- Webhook sends
- Email notifications
- File uploads to S3/Cloudinary

### Forbidden
- Writes to production databases (without explicit instruction)
- Infrastructure changes (AWS resources)
- Payment processing (without explicit instruction)
- Mass data operations (bulk deletes, migrations)

## Database Safety

### Allowed After Approval
- `db:generate` (creates migration files, doesn't execute)
- `db:migrate` (applies migrations in development)
- Schema changes via Drizzle ORM

### Forbidden
- `db:push` in production (non-deterministic)
- Direct SQL execution (bypass ORM)
- Schema changes without migration files
- Dropping tables without explicit instruction

## Git Safety

### Allowed After Approval
- Commits to feature branches
- Descriptive commit messages
- Staging changes (`git add`)

### Requires Explicit Instruction
- Push to remote
- Merge to main/master
- Force push
- Rebase/amend (destructive)

### Forbidden
- `git push --force` to main/master
- Modify commit history on shared branches
- Skip pre-commit hooks
- Commit secrets or credentials

## Error Handling

### Execution Failure
**Action**:
1. Halt remaining steps
2. Emit RIS log with SIGNAL: ERROR
3. Report to human
4. Do not retry without new approval

### Partial Success
**Action**:
1. Complete approved steps that succeeded
2. Report which step failed
3. Emit RIS log for completed work
4. Request new PLAN for remaining work

## Verification Requirements

After ACT phase, agent must:
- [ ] Verify all planned files were created/modified
- [ ] Confirm no unintended side effects
- [ ] Check for drift (UGL-L)
- [ ] Emit RIS log with SIGNAL: SUCCESS or ERROR
- [ ] Report completion to human

## Related UGLs
- UGL-A (Identity): Agent must identify before executing
- UGL-B (Context Sync): Load context before planning
- UGL-C (Lane Boundaries): Stay within assigned lane
- UGL-K (RIS Logging): Log all execution actions
- UGL-L (Verification): Validate after execution
