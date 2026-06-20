# Mission Queue Runner Guide

This document defines how to execute the Mission Queue system, how tasks are processed, how modes transition, and how to recover from execution failures.

## Starting the Queue
To start or process the queue, run the validation script first to verify formatting compliance, then prompt the agent to start processing:

### PowerShell (Windows)
```powershell
# 1. Check queue configuration syntax
npm run validate:queue

# 2. Command the agent
"Please read .agent/queue/queue.yaml and execute the next pending task."
```

### Bash (macOS/Linux)
```bash
# 1. Check queue configuration syntax
npm run validate:queue

# 2. Command the agent
"Please read .agent/queue/queue.yaml and execute the next pending task."
```

---

## How Mode Selection Works
The execution behavior for each task is governed by either the global mode or an individual task-level override:

1. **Task-Level Override (`mode_override`):** If a task has `mode_override: autopilot` or `mode_override: governed`, this mode is selected for the task.
2. **Global Active Mode (`active_mode`):** If `mode_override` is `null` (default), the task uses the global `active_mode` defined at the top of `.agent/queue/queue.yaml`.

---

## How Task Dependencies Work
Before any task starts, the runner checks its `depends_on` list:
- **Condition:** All task IDs listed in `depends_on` must have their status marked as `completed` in `queue.yaml` or appear in the `completed.yaml` log.
- **Blocked State:** If any dependency is incomplete, the runner marks the task's status as `blocked` and stops processing.
- **Execution Order:** Tasks must be executed in order of their indexes, skipping already completed/failed/skipped tasks unless they are being retried.

---

## How Validation Works
When a task has `validation_required: true`, the runner must:
1. Detect the project's package manager and configuration files.
2. Run the specified validation command(s) (e.g. `npm test`, `npm run build`, `npm run lint`).
3. If the validation command returns exit code `0`, validation passes.
4. If it returns a non-zero exit code, validation fails.

---

## When the Agent Stops
The runner will immediately stop processing and output a notification to the user in these scenarios:
1. **Validation Failure:** Any task fails validation, and `stop_on_validation_failure` is true.
2. **Task Failure:** A task status changes to `failed` and `stop_on_failure` is true.
3. **Safety Violations:** An attempt is made to delete files, perform destructive database changes, or alter authentication without the required user confirmation.
4. **Governed Step Transition:** In Governed Mode, after a task completes successfully, the runner halts and asks the user for confirmation before reading the next task (due to `continue_after_successful_validation: false`).

---

## Logging Completed and Failed Tasks
- **Completed Tasks:** Successful tasks are appended to `.agent/queue/completed.yaml` with the following structure:
  ```yaml
  - id: "001"
    title: "Task Title"
    completed_at: "YYYY-MM-DDTHH:MM:SSZ"
    mode_used: "governed"
    files_changed: ["src/index.js"]
    validation_commands_run: ["npm run lint"]
    validation_result: "success"
    notes: "Detailed summary of findings"
  ```
- **Failed Tasks:** Failed tasks are appended to `.agent/queue/failed.yaml` with the following structure:
  ```yaml
  - id: "002"
    title: "Task Title"
    failed_at: "YYYY-MM-DDTHH:MM:SSZ"
    mode_used: "autopilot"
    failure_reason: "Tests failed with exit code 1"
    files_changed: ["src/db.js"]
    validation_commands_run: ["npm test"]
    recovery_recommendation: "Review the logs in failed.yaml and fix syntax errors."
  ```

---

## How to Resume after Failure
If a task fails:
1. Review the details in `.agent/queue/failed.yaml` and the terminal logs.
2. Modify the files or fix the issue.
3. Update the task status in `.agent/queue/queue.yaml` from `failed` back to `pending`.
4. Run `npm run validate:queue` to ensure the YAML file is still valid.
5. Re-run the queue by requesting the agent to process the pending tasks.

---

## Switching Between Autopilot and Governed Mode
To switch the global execution mode, open `.agent/queue/queue.yaml` and update the `active_mode` key:

### Example: Switch to Autopilot Mode
```yaml
# Change from governed to autopilot
active_mode: autopilot
```

### Example: Switch to Governed Mode
```yaml
# Change from autopilot to governed
active_mode: governed
```
