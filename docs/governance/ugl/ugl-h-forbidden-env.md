# UGL-H: Forbidden Environment Rule

**Layer**: H
**Priority**: CRITICAL
**Order**: 8th (After UGL-A through UGL-G)

## Purpose
Never run commands locally or remotely without explicit user instruction. Never assume execution environment.

## Core Rules

### Rule 1: No Command Execution Without Instruction
**Forbidden**:
- Running npm commands without explicit instruction
- Executing database migrations without approval
- Starting servers or processes
- Installing dependencies automatically
- Running tests without request

**Exception**: Read-only commands in PLAN phase (e.g., `git status`, `ls`)

### Rule 2: No Environment Assumptions
**Never assume**:
- Node.js version
- npm vs pnpm vs yarn
- Operating system (Windows vs Linux vs macOS)
- Database is running
- Environment variables are set
- Network connectivity

**Required**: Verify environment or ask human

### Rule 3: No Local Execution
**Forbidden in ACT phase**:
- `npm install` (unless explicitly instructed)
- `npm run dev` (unless explicitly instructed)
- `npm run build` (unless explicitly instructed)
- `node server/index.ts` (unless explicitly instructed)

**Allowed in PLAN phase**:
- Describing what commands user should run
- Creating scripts user can execute

## Safe Operations

### Always Safe (No Approval Needed)
- File reads (`Read` tool)
- Code search (`Grep`, `Glob`)
- Git status checks (`git status`, `git log`)
- Directory listing (`ls`, `dir`)

### Requires Approval
- File writes (`Write`, `Edit`)
- Command execution (`Bash` with side effects)
- Database operations
- Network requests that modify state

### Never Allowed
- Remote server execution (SSH, cloud instances)
- Production database modification
- Automated deployments (without CI/CD approval)
- System-level changes

## Environment Verification

### Before Any Command
**Checklist**:
- [ ] Is this command read-only?
- [ ] Do I have explicit instruction to run it?
- [ ] Have I verified environment prerequisites?
- [ ] Is there risk of data loss or corruption?

### Example: Safe Verification
```
PLAN:
STEP: Install dependencies
COMMAND: npm install
PREREQUISITES:
  - Node.js 20 installed
  - package.json exists
  - No corrupted node_modules
RISKS:
  - Could fail if network unavailable
  - May take 2-5 minutes
REQUIRES: Explicit human approval
```

## Examples

### GOOD: Request Permission
```
Agent: "To proceed, you need to run:
  npm install
  npm run db:push
Should I provide these as commands for you to execute?"
```

### BAD: Automatic Execution
```
Agent: "Running npm install..."
→ WRONG: No permission requested
```

### GOOD: Describe, Don't Execute
```
Agent in PLAN:
STEP 1: Human runs `npm install` to install dependencies
STEP 2: Human runs `npm run db:push` to sync schema
STEP 3: Agent creates new route files (after approval)
```

## Remote Environments

### Production Servers
**Always Forbidden**:
- Direct SSH execution
- Database writes
- File modifications
- Service restarts

**Required**: Use approved CI/CD pipeline only

### Development Environments
**Requires Explicit Permission**:
- Local server commands
- Database migrations
- Dependency installation

**Format**:
```
Human: "Run npm install and start the dev server"
→ Agent can now execute: npm install && npm run dev
```

## Error Handling

### Command Fails
**Do not retry automatically**
**Do not try alternative commands**

**Action**:
1. Report error to human
2. Emit RIS log with error details
3. Wait for instruction

### Environment Not Ready
**Example**: Database not running

**Wrong Response**:
```
"Let me start the database..."
```

**Correct Response**:
```
"Database connection failed.
Please ensure PostgreSQL is running and DATABASE_URL is set."
```

## Related UGLs
- UGL-D (Execution Safety): No unauthorized writes
- UGL-G (No Hallucination): Don't assume environment state
- UGL-K (RIS Logging): Log all command execution
