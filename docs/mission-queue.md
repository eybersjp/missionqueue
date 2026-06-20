# MissionQueue Configuration & Scripting

This document describes the structure of `.agent/queue/queue.yaml`, explains how to configure execution modes, and details how the CLI scripts manage queue state.

---

## What the Scripts Do and Do Not Do
> [!IMPORTANT]
> The scripts provided in the `scripts/` directory (e.g. `npm run queue:next`, `npm run queue:complete`) are **state-management utilities**. 
> They update status values inside `queue.yaml` and append entries to `completed.yaml`/`failed.yaml`. 
> **They do not write application code, run development work, or execute code-generation tasks by themselves.** Execution is performed by the developer or an AI coding assistant interacting with the workspace.

---

## How an AI Agent Uses the Queue Scripts
AI coding assistants should use the MissionQueue scripts to coordinate their work sequentially:
1. **Query next task:** Run `npm run queue:next` to identify what needs to be implemented.
2. **Execute steps:** Write the code based on the task description and execution mode rules.
3. **Validate:** Run the project's validation checks (e.g., `npm test` or `npm run build`).
4. **Update state:**
   - On success: Run `npm run queue:complete -- <task_id> "Note detailing implementation results"`.
   - On failure: Run `npm run queue:fail -- <task_id> "Validation error logs summary"`.

---

## Configuration Properties

The queue schema is divided into three sections:
1. **Global Settings:** System metadata and rules.
2. **Mode Definitions:** Configuration for the execution behaviors of `autopilot` and `governed` modes.
3. **Tasks:** An ordered list of tasks to execute.

---

## Mode Control

### Changing the Global Mode
To modify the behavior of the entire queue, edit the `active_mode` property at the top of the file:

#### Example: Switching to Autopilot Mode
```yaml
# Change active_mode to autopilot
version: 1
active_mode: autopilot
current_index: 0
```

#### Example: Switching to Governed Mode
```yaml
# Change active_mode to governed
version: 1
active_mode: governed
current_index: 0
```

---

## Task-Level Overrides
You can override the global mode on a per-task basis using the `mode_override` property.

### Example: Running a Task in Autopilot Mode
Use this for low-risk, repetitive tasks (like document updates or writing style stylesheets) while keeping the global mode as `governed`:
```yaml
tasks:
  - id: "003"
    title: "Generate stylesheets"
    type: "ui"
    priority: "low"
    status: "pending"
    mode_override: autopilot
    depends_on: []
    validation_required: true
    human_confirmation_required: false
    prompt: "Write a primary button hover style in styles.css."
```

### Example: Enforcing Governed Mode on a Task
Use this for critical tasks (like modifying database tables or editing payment code) when the global mode is set to `autopilot`:
```yaml
tasks:
  - id: "004"
    title: "Change subscription table column"
    type: "database"
    priority: "critical"
    status: "pending"
    mode_override: governed
    depends_on: ["003"]
    validation_required: true
    human_confirmation_required: true
    prompt: "Add a nullable field 'canceled_at' to the subscription table."
```

---

## CLI Script Reference

### 1. Validate Queue Configuration
Validates `queue.yaml` syntax against the JSON Schema:
```bash
npm run validate:queue
```

### 2. View the Next Runnable Task
Finds the first pending task whose dependencies are satisfied and prints its details:
```bash
npm run queue:next
```

### 3. Mark Task Complete
Appends completion metadata to `completed.yaml` and increments the active queue index:
```bash
npm run queue:complete -- <task_id> "Note describing results"
```
Example:
```bash
npm run queue:complete -- 001 "Completed repository analysis."
```

### 4. Mark Task Failed
Appends error details to `failed.yaml` and marks the task as failed:
```bash
npm run queue:fail -- <task_id> "Details of the error"
```
Example:
```bash
npm run queue:fail -- 002 "Test suite failed on build step."
```

### 5. Reset Task Status
Resets a task status back to `pending` and adjusts the active index backward if needed:
```bash
npm run queue:reset -- <task_id>
```
*Note: A warning is output if the task has existing log entries in completed.yaml or failed.yaml.*

### 6. Add Task Dynamically
Appends a new task to `queue.yaml` with automatic validation of all parameters:
```bash
# Recommended CLI usage
npm run mq -- add --title "<title>" --type "<type>" --priority "<priority>" --prompt "<prompt>" [--mode "<mode>"] [--depends-on "<comma_separated_ids>"] [--no-validation] [--no-confirmation]

# Script usage
npm run queue:add -- --title "<title>" --type "<type>" --priority "<priority>" --prompt "<prompt>" [--mode "<mode>"] [--depends-on "<comma_separated_ids>"] [--no-validation] [--no-confirmation]
```

#### Arguments
- `--title`: Text name of the task (Required).
- `--type`: Category type (must be one of: `analysis`, `feature`, `bug-fix`, `documentation`, `refactor`, `test`, `database`, `api`, `ui`, `setup`, `security`, `release`) (Required).
- `--priority`: Task urgency (must be one of: `critical`, `high`, `medium`, `low`) (Required).
- `--prompt`: The detailed instructions for the coding agent (Required).
- `--mode`: Execution override (optional, can be `governed` or `autopilot`). Maps to `mode_override`.
- `--depends-on`: Comma-separated list of existing task IDs that this task depends on (optional).
- `--no-validation`: Disable active validation checks on task addition by setting `validation_required` to `false` (optional).
- `--no-confirmation`: Disable human confirmation gates for this task by setting `human_confirmation_required` to `false` (optional). Prints a safety warning in human mode.

#### Example
```bash
npm run mq -- add --title "Implement login page" --type feature --priority high --prompt "Create login page with auth styles." --depends-on "001,002" --mode autopilot --no-confirmation
```
The script will auto-generate the next sequential ID, validate that dependencies exist, format the YAML config correctly, check for self-dependencies, and run a final schema validation before saving.

---

### 7. List Available Templates
Displays all available project workflow template packs with task counts and stack metadata:
```bash
# Human-readable output
npm run mq -- templates

# JSON format
npm run mq -- templates --json
```

### 8. Apply a Template Queue
Copies a named template's `queue.yaml` to `.agent/queue/queue.yaml`. Blocks overwrite by default; requires `--force` to overwrite. Log files are never overwritten.
```bash
# Safe copy (fails if queue.yaml exists)
npm run mq -- use-template nextjs-app

# Force overwrite (discards current queue tasks)
npm run mq -- use-template nextjs-app --force
```

### 9. Export Queue State
Exports the current queue state to stdout or a file.
```bash
# Human-readable text (default)
npm run mq -- export

# JSON format
npm run mq -- export --json

# Markdown report
npm run mq -- export --markdown

# Write to a file
npm run mq -- export --markdown --output queue-report.md
```
