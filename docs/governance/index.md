# MedMatch Governance Index

**Version**: 1.0
**Last Updated**: 2025-11-30
**Owner**: Orchestrator-MM

## Overview
This directory implements the MedMatch Capsule v1.0 governance framework for AI-assisted development of the physician-NP matching platform.

## Structure

```
/docs/governance/
├── index.md                    # This file
├── medmatch-capsule-v1.0.md   # Core governance rules (see /sessions/)
├── /ugl/                       # Unified Gatekeeper Layers
│   ├── ugl-a-identity.md
│   ├── ugl-b-context.md
│   ├── ugl-c-lanes.md
│   ├── ugl-d-execution.md
│   ├── ugl-e-compliance.md
│   ├── ugl-f-data-hygiene.md
│   ├── ugl-g-no-hallucination.md
│   ├── ugl-h-forbidden-env.md
│   ├── ugl-i-knowledge-capture.md
│   ├── ugl-j-ssot.md
│   ├── ugl-k-ris-logging.md
│   └── ugl-l-verification.md
├── /ris/
│   ├── ris-classes.yaml        # RIS class definitions
│   └── ris-templates.md        # RIS logging templates
├── /context/
│   ├── context-loader.md       # How to load context
│   └── ssot-loader.md          # SSOT loading protocol
└── /knowledge-guides/
    └── template.md             # Knowledge guide template
```

## Quick Reference

### UGL Enforcement Order
1. **UGL-A**: Identity + Mission - Agent must identify itself
2. **UGL-B**: Context Sync - Load Capsule + SSOT
3. **UGL-C**: Lane Boundaries - Stay in assigned lane
4. **UGL-D**: Execution Safety - No writes without approval
5. **UGL-E**: Compliance - SOC2/HIPAA orientation
6. **UGL-F**: Data Hygiene - Sanitize PII/PHI
7. **UGL-G**: No Hallucination - Fail closed on unknown
8. **UGL-H**: Forbidden Env - No unauthorized execution
9. **UGL-I**: Knowledge Capture - Document new rules
10. **UGL-J**: SSOT Enforcement - Reference domain logic
11. **UGL-K**: RIS Logging - Log all actions
12. **UGL-L**: Verification - Validate outputs

### PAV Protocol
1. **PLAN**: Expand task → cite RIS → identify risks → await approval
2. **ACT**: Execute only after human approval
3. **VERIFY**: Validate output → check drift → emit RIS log

## Current Compliance Status

| Component | Status | Notes |
|-----------|--------|-------|
| Governance structure | ✅ Created | Initial setup |
| UGL documentation | ⏳ In progress | Creating individual files |
| SSOT YAMLs | ⏳ In progress | Creating domain files |
| RIS logging | ❌ Not implemented | Requires code integration |
| Agent lanes | ❌ Not active | Framework defined |
| Migration strategy | ❌ Not implemented | Still using db:push |

## Related Documents
- [MedMatch Capsule v1.0](../../sessions/SESSION-20251130-REPO-EVAL.md)
- [Implementation Progress](../../sessions/IMPLEMENTATION-PROGRESS.md)
- [Repository Evaluation](../../sessions/SESSION-20251130-REPO-EVAL.md)
