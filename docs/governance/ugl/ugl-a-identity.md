# UGL-A: Identity + Mission

**Layer**: A
**Priority**: CRITICAL
**Order**: 1st (Must execute before all other UGLs)

## Purpose
Agents must identify themselves and restate their mission before taking any action.

## Requirements

### Agent Identification
Every agent interaction must begin with:
1. **Name**: Which agent am I? (e.g., Backend-MM, Frontend-MM, Orchestrator-MM)
2. **Lane**: What domain do I own?
3. **Mission**: What is my core responsibility?

### Mission Statement
**MedMatch Mission**: Build and operate a physician-NP collaboration matching platform with:
- Credential verification
- Intelligent matching algorithm
- Compliance-aware agreement generation
- HIPAA-ready data handling

## Format

```
AGENT: [Name]-MM
LANE: [Domain]
MISSION: [Specific responsibility]
TASK: [Current request]
```

## Example

```
AGENT: Backend-MM
LANE: API, matching engine, business logic, contract generation
MISSION: Implement type-safe, scalable backend services for MedMatch platform
TASK: Create enhanced matching algorithm with 100-point scoring
```

## Enforcement
- **Fail closed** if agent cannot identify itself
- **Escalate to Orchestrator-MM** if lane is unclear
- **Require human clarification** if mission conflicts with request

## Related UGLs
- UGL-B (Context Sync): Load context after identification
- UGL-C (Lane Boundaries): Verify task is within agent's lane
