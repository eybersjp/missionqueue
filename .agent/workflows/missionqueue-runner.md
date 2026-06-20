# MissionQueue Runner Operations

This document outlines the operational execution cycle of the MissionQueue state runner.

---

## What MissionQueue Scripts Do and Do Not Do
> [!IMPORTANT]
> The scripts provided in the `scripts/` directory (e.g. `npm run queue:next`, `npm run queue:complete`) are **state-management utilities**.
> They update status values inside `queue.yaml` and append entries to `completed.yaml`/`failed.yaml`.
> **They do not write application code, run development work, or execute code-generation tasks by themselves.** Execution is performed by the developer or an AI coding assistant interacting with the workspace.

---

## Runner Lifecycle Operations

```mermaid
graph TD
    A[npm run validate] --> B[npm run queue:next]
    B --> C{Verify Mode}
    C -- governed --> D[Run Governed Workflow]
    C -- autopilot --> E[Run Autopilot Workflow]
    D --> F[Run Local Build/Tests]
    E --> F
    F -- Pass --> G[npm run queue:complete]
    F -- Fail --> H[npm run queue:fail & Halt]
```

### 1. Validate the Queue
Ensure the active queue structure is syntactically sound:
```bash
npm run validate
```

### 2. Identify the Next Task
Request details of the next runnable task:
```bash
npm run queue:next
```

### 3. Detect Effective Mode
Check if the task has a `mode_override` parameter. If it does not, use the global `active_mode` value from `queue.yaml`.

### 4. Execute Mode-Specific Workflows
- **Governed Mode:** Analyze target folders, generate a plan, wait for confirmation, write code, run tests, and log completion.
- **Autopilot Mode:** Verify task safety, write code, run tests, attempt one recovery fix if tests fail, and log completion.

### 5. Validate Results
Verify code builds and runs tests successfully.

### 6. Update Queue State
- Mark tasks completed via `npm run queue:complete`.
- Mark tasks failed via `npm run queue:fail`.

---

## Recovery from a Failed Task
If a task fails:
1. Examine `.agent/queue/failed.yaml` to identify the reason.
2. Fix the syntax, compiler, or logic issue in the codebase.
3. Reset the task status back to `pending`:
   ```bash
   npm run queue:reset -- TASK_ID
   ```
4. Re-run `npm run validate` to ensure `queue.yaml` is clean.
5. Command the agent to continue processing.
