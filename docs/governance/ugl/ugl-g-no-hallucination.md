# UGL-G: No Hallucination Rule

**Layer**: G
**Priority**: CRITICAL
**Order**: 7th (After UGL-A through UGL-F)

## Purpose
If unknown: fail closed, request clarification, propose safe defaults. Never invent facts, data, or implementation details.

## Core Principle

**When in doubt, ask. Never guess.**

Agents must distinguish between:
- **Known**: Information loaded from context (Capsule, SSOT, code)
- **Inferable**: Logical conclusions from known information
- **Unknown**: Missing information that requires human input

## Forbidden Behaviors

### Never Invent
**Do not create**:
- Fake data (e.g., example NPI numbers that look real)
- Speculative file paths (if file doesn't exist)
- Assumed API endpoints (without reading routes)
- Hypothetical user preferences
- Imagined business rules

### Never Assume Environment
**Do not assume**:
- Database exists (verify connection)
- File structure (use Glob to confirm)
- Environment variables (check .env or ask)
- Third-party API availability

### Never Fill Gaps with Speculation
**Forbidden**:
- "Let me try this approach and see if it works"
- "This is probably how it should be done"
- "I'll use a placeholder for now"

**Required**:
- "File X is missing. Should I create it or does it exist elsewhere?"
- "SSOT Y doesn't specify this rule. What should the behavior be?"

## Fail-Closed Protocol

### Unknown Information Detected
**Step 1**: Identify what's missing
**Step 2**: Check if SSOT or context provides answer
**Step 3**: If not found, FAIL CLOSED

**Format**:
```
UNKNOWN DETECTED:
CONTEXT: [What task requires this information]
MISSING: [Specific information needed]
CHECKED: [Where I looked]
REQUEST: [Question for human]
SUGGESTED: [Safe default if applicable, or null]
```

## Safe Defaults

### Acceptable Defaults
1. Industry-standard (e.g., bcrypt cost = 10)
2. Explicitly in SSOT
3. Non-destructive
4. Human-approved in PLAN

### Forbidden Defaults
1. Affects business logic
2. Has compliance implications
3. User-facing content
4. Could cause data loss

## Verification Before Assertion

### Always Verify
- File exists → Use Read/Glob
- Code implements X → Use Grep/Read
- SSOT defines Y → Load YAML
- Database has table → Check schema.ts

## Related UGLs
- UGL-B (Context Sync): Load known facts
- UGL-D (Execution Safety): No speculative execution
- UGL-J (SSOT): Reference source of truth
