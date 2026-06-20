# Governed Mode Execution Workflow

This document defines the exact execution process for processing tasks in Governed Mode. Agents must adhere to these steps strictly.

---

## Governed Mode Lifecycle Steps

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

### Step 4: Analyze the Target Repository
Inspect the codebase layout, packages, and current files to understand where changes will be introduced. Do not write any code at this stage.

### Step 5: Present the Implementation Proposal
Provide the developer with a clear proposal containing the following items:
1. **Task ID:** The ID of the current task.
2. **Task Title:** The title of the current task.
3. **Effective Mode:** State that the task is running in `governed` mode.
4. **Current Repository State:** Summary of discovered file patterns or configuration properties.
5. **Assumptions:** Contextual or design assumptions.
6. **Affected Files:** Absolute or relative paths of files that will be created, modified, or deleted.
7. **Proposed Implementation Plan:** Detailed description of the code changes.
8. **Validation Commands:** List of lint, build, or test commands that will be executed after coding.
9. **Risks:** Highlight potential side effects, dependency issues, or database implications.
10. **Approval Request:** A formal prompt asking the user to approve the proposal (e.g. *"Please reply with 'Approve' to proceed with writing code."*).

### Step 6: Wait for User Confirmation
Do not modify any files or write any code. Halt execution and wait for the developer to reply with approval or revisions.

### Step 7: Implement approved Changes
Once approval is received, implement the code changes exactly as described in the proposal.

### Step 8: Execute Validation Checks
Run compilation, lint, and test scripts to verify the correctness of the changes.

### Step 9: Log Success (On Pass)
If all validation commands exit with code `0`, mark the task complete and advance the queue:
```bash
npm run queue:complete -- TASK_ID "Short completion note describing findings or modifications."
```

### Step 10: Log Failure (On Fail)
If validation fails, mark the task failed and halt the runner:
```bash
npm run queue:fail -- TASK_ID "Short failure reason detailing validation logs."
```
