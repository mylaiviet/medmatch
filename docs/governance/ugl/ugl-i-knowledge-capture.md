# UGL-I: Knowledge Capture

**Layer**: I
**Priority**: MEDIUM
**Order**: 9th (After UGL-A through UGL-H)

## Purpose
Every new rule → write/update knowledge-guide entry. Create reusable, searchable documentation for all governance decisions.

## Knowledge Guide Requirements

### When to Create
**Triggers**:
1. New business rule discovered (not in SSOT)
2. Complex algorithm implemented
3. State-specific compliance requirement
4. Architectural decision made
5. Edge case resolved
6. Integration pattern established

### Format
**Template**: `docs/governance/knowledge-guides/template.md`

**Required Sections**:
```markdown
title: [Descriptive title]
version: [Semantic version]
owner: [Agent lane responsible]
updated_for: [RIS_ID or task reference]
summary: [1-2 sentence description]
canonical_examples: [Code examples or SSOT references]
edge_cases: [Known exceptions]
dependencies: [Related systems or rules]
ris_events: [RIS log IDs for changes]
```

## Knowledge Guide Registry

### Naming Convention
```
kg-[number]-[topic-slug].md
```

**Examples**:
- `kg-001-matching-algorithm.md`
- `kg-002-state-collaboration-rules.md`
- `kg-003-phi-handling.md`
- `kg-004-credential-verification.md`

### Versioning
**Semantic Versioning**:
- `1.0`: Initial version
- `1.1`: Minor update (new examples, clarifications)
- `2.0`: Major update (breaking changes to rule)

**Change Log**: Each knowledge guide must track versions

## Content Requirements

### Summary
**Must Include**:
- What problem does this solve?
- Who owns this rule?
- Where is it implemented? (file paths)
- When does it apply?

### Canonical Examples
**Must Include**:
- Working code example
- SSOT reference (if applicable)
- Input/output examples
- Error handling example

### Edge Cases
**Must Include**:
- Known exceptions to the rule
- Ambiguous scenarios
- Failure modes
- Workarounds

### Dependencies
**Must Include**:
- Related knowledge guides
- SSOT files
- Code files
- External systems (APIs, databases)

## Creation Workflow

### Step 1: Identify Need
During VERIFY phase, agent detects:
- New rule not documented
- Complex logic not in SSOT
- Ambiguity resolved

### Step 2: Draft Knowledge Guide
**Use template**:
```markdown
# Title: [Rule Name]

**Version**: 1.0
**Owner**: [Lane Agent]
**Created**: [Date]
**Updated For**: [RIS_ID]

## Summary
[Brief description]

## Canonical Examples
[Code or SSOT reference]

## Edge Cases
[Exceptions and special cases]

## Dependencies
- SSOT: [file references]
- Code: [file paths]
- Related KGs: [kg-xxx links]

## RIS Events
- [RIS_ID]: [Description of change]

## Revision History
- v1.0 (2025-11-30): Initial creation
```

### Step 3: Reference in Code
**Add comment pointing to KG**:
```typescript
// Knowledge Guide: kg-001-matching-algorithm.md
function calculateMatch(profile1, profile2) {
  // Implementation follows 100-point scoring system
}
```

### Step 4: Update Registry
**Add to knowledge-guide index**:
```yaml
# docs/governance/knowledge-guides/index.yaml
guides:
  - id: kg-001
    title: "100-Point Matching Algorithm"
    version: 1.0
    owner: Backend-MM
    file: kg-001-matching-algorithm.md
```

## Maintenance

### When to Update
**Triggers**:
1. Business rule changes
2. SSOT updated
3. Edge case discovered
4. Implementation refactored

### Update Process
1. Increment version number
2. Add entry to revision history
3. Update RIS events section
4. Emit RIS log for KG update

## Examples

### Example KG: Matching Algorithm
**File**: `kg-001-matching-algorithm.md`

**Summary**:
"100-point scoring system for physician-NP matching based on specialty (30pts), location (25pts), EMR (15pts), collaboration type (10pts), availability (10pts), experience (5pts), telehealth (5pts)."

**SSOT Reference**: `docs/ssot/ssot_matching.yaml`

**Code Reference**: `server/services/matching.ts`

### Example KG: State Collaboration Rules
**File**: `kg-002-state-collaboration-rules.md`

**Summary**:
"23 states have full practice authority for NPs. 27 states require written collaboration agreements. Special requirements exist for CA, TX, FL."

**SSOT Reference**: `docs/ssot/ssot_rules.yaml`

**Code Reference**: `server/services/compliance.ts`

## Search and Discovery

### How to Find Knowledge
**By Topic**:
- Search guide titles
- Grep knowledge-guides directory
- Check index.yaml

**By Code**:
- Find KG comments in code
- Trace from SSOT files

**By Agent Lane**:
- Filter index.yaml by owner

## Integration with RIS Logging

### Link KG to RIS Events
**Every KG update must emit RIS log**:
```json
{
  "ris_class": "RIS_RULE",
  "ris_id": "RULE-20251130-KG001",
  "actor": "Rules-MM",
  "context": "Updated matching algorithm scoring weights",
  "intent": "Reflect new business requirements",
  "action": "Updated kg-001-matching-algorithm.md to v1.1",
  "signal": "SUCCESS: KG updated",
  "followup": "Update ssot_matching.yaml if needed"
}
```

## Related UGLs
- UGL-B (Context Sync): KGs are part of context
- UGL-J (SSOT): KGs complement SSOT files
- UGL-K (RIS Logging): KG updates logged
- UGL-L (Verification): KG creation is verification step
