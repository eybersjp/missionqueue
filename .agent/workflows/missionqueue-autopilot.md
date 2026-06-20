# Autopilot Mode Execution Workflow

This document defines the exact execution process for processing tasks in Autopilot Mode.

---

## Autopilot Mode Lifecycle Steps

### Step 1: Validate Queue Integrity
Ensure the queue configuration is structurally correct before executing any tasks:
```bash
npm run validate
```

### Step 2: Query the Next Task
Request details of the next pending task:
```bash
npm run queue:next
```

### Step 3: Read the Task Details
Identify the task ID, title, type, priority, and prompt from the script output.

### Step 4: Safety Check (Confirm Task is Safe for Autopilot)
Before implementing, check if the task prompt requires any of the following high-risk actions. If it does, **the agent must immediately halt, transition the task to Governed Mode, and ask for user approval**:
1. Deleting files or folders.
2. Destructive database migrations (e.g. `DROP TABLE`, `DROP COLUMN`).
3. Modifying authentication or authorization paths.
4. Modifying production deployment files or configurations.
5. Reading, modifying, or creating API keys, tokens, or `.env` secrets.
6. Changing payment, billing, or subscription logic.
7. Attempting broad code architecture rewrites or refactoring multiple modules.
8. Installing unknown or untrusted third-party packages.
9. Making modifications to directories outside the repository root.

### Step 5: Implement Changes
If the task passes the safety check, proceed with writing the code and implementing the required changes.

### Step 6: Run Validation
Execute compilation, lint, and test scripts (e.g. `npm test`, `npm run build`) to verify the implementation.

### Step 7: Mark Completed (On Pass)
If validation succeeds, log completion and advance the queue:
```bash
npm run queue:complete -- TASK_ID "Completed task automatically via Autopilot Mode."
```

### Step 8: Attempt Local Fix (On Initial Fail)
If validation fails, the agent is allowed **one (1) local, low-risk fix attempt** to resolve the issue (e.g. fixing a typo, resolving a compiler imports warning). Re-run validation.

### Step 9: Fail and Halt (On Repeated Fail)
If validation still fails after the single fix attempt, mark the task failed and halt the queue runner immediately to prevent cascading errors:
```bash
npm run queue:fail -- TASK_ID "Task failed validation tests in Autopilot Mode."
```
