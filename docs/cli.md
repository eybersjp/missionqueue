# MissionQueue CLI Reference Manual

MissionQueue v1.3.0 introduces project template packs, queue state export, and a safe template initialization flow alongside the central CLI wrapper (`missionqueue` / `mq`).

---

## 1. Central CLI Entrypoint

The main CLI can be invoked directly after installing, or via `npm run`:

```bash
# Using npm script shortcut
npm run mq -- <command> [options]

# Using global command (if installed via npm link / globally)
missionqueue <command> [options]
```

### Supported Commands

| Command | Action | Supported Flags | Description |
| :--- | :--- | :--- | :--- |
| `help` | Show Help Guide | None | Prints the CLI reference, examples, and autopilot safety warnings. |
| `init` | Initialize Queue | `--template <name>`, `--force` | Sets up `.agent/queue/queue.yaml` and prompt directories. Accepts an optional project template to copy during init. Skips existing files by default; `--force` overwrites (never overwrites completed/failed logs). |
| `validate` | Validate Queue Schema | None | Performs schema validations on the active queue. |
| `list` | List Checklist | `--json` | Lists all tasks, active modes, indexes, next runnable task, and completion percentages. |
| `next` | Get Next Task | `--json` | Outputs details (or JSON object) of the next runnable pending task. |
| `add` | Append New Task | `--title`, `--type`, `--priority`, `--prompt`, `--mode`, `--depends-on`, `--no-validation`, `--no-confirmation` | Dynamically appends a task to the queue and auto-validates. |
| `complete` | Mark Task Complete | None | Marks task as completed, recalculates current index, and logs git diff status metadata. |
| `fail` | Mark Task Failed | None | Marks task as failed and logs error context. |
| `reset` | Reset Queue | None | Resets current index to 0 and marks all tasks back to `pending`. |
| `doctor` | Health Diagnostic | `--json` | Runs deep folder, script, gitignore, and private reference scans. |
| `history` | Inspect Log History | `--json` | Shows completed and failed task tallies and historical notes. |
| `templates` | List Template Packs | `--json` | Lists all available project workflow templates with task counts and metadata. |
| `use-template` | Apply Template Queue | `--force` | Copies a named template `queue.yaml` into `.agent/queue/queue.yaml`. Blocks overwrite unless `--force` is specified. Never overwrites log files. |
| `export` | Export Queue State | `--json`, `--markdown`, `--output <path>` | Exports the active queue state as human-readable text, JSON, or a Markdown report. Optionally writes to a file with `--output`. |

---

## 2. Project Workflow Templates

MissionQueue v1.3.0 ships five pre-built workflow templates for common web project types.

### List Available Templates

```bash
npm run mq -- templates
npm run mq -- templates --json
```

Available template packs:

| Template ID | Project Type | Tasks |
| :--- | :--- | :--- |
| `nextjs-app` | Next.js web application | Layout, routing, styling, compile check |
| `vite-react-app` | Vite + React client app | Setup, routing, state, component testing |
| `express-api` | Express REST API backend | Routes, input validation, logging, integration tests |
| `fullstack-saas` | SaaS fullstack application | DB migrations, auth, UI layout, E2E tests |
| `docs-site` | Documentation/content site | Content checks, navigation, link audit |

### Apply a Template

```bash
# Copy a template queue into .agent/queue/queue.yaml (safe, non-destructive)
npm run mq -- use-template nextjs-app

# Force overwrite existing queue (warns before overwriting)
npm run mq -- use-template nextjs-app --force
```

> [!WARNING]
> Using `--force` with `use-template` discards your current active queue configuration tasks. The completed and failed log files are **never** overwritten.

### Initialize with a Template

```bash
# Initialize the full MissionQueue structure using a project template
npm run mq -- init --template nextjs-app

# Force overwrite existing files during init (excluding log files)
npm run mq -- init --template nextjs-app --force
```

---

## 3. Queue State Export

Export a snapshot of the active queue for reporting, sharing, or CI pipelines.

```bash
# Human-readable summary (default)
npm run mq -- export

# Machine-readable JSON
npm run mq -- export --json

# Markdown report
npm run mq -- export --markdown

# Write output to a file
npm run mq -- export --markdown --output queue-report.md
npm run mq -- export --json --output queue-state.json
```

The export output includes:
- Active mode and current index
- Progress percentage (completed / total tasks)
- Next runnable task
- Per-task breakdown (status, type, priority, effective mode, blocked-by)

---

## 4. Stronger Schema & Dependency Validation

The queue validator (`scripts/lib/queue-utils.mjs`) is hardened to detect structural, dependency, and state errors:

* **Circular Dependencies:** Depth-first cycle detection checks for circular reference chains and fails with a traceback (e.g. `Circular dependency detected: 001 -> 002 -> 003 -> 001`).
* **Self-Dependencies:** Fails if a task ID is declared in its own `depends_on` list.
* **Duplicate Dependencies:** Fails if `depends_on` references the same task ID multiple times.
* **Non-existent Dependencies:** Fails if a task depends on an ID not registered in the active queue tasks list.
* **Failed/Skipped Prerequisites:** Fails if a task depends on a task whose status is `failed` or `skipped`.
* **Out-of-bounds Indexing:** Fails if `current_index` is negative or greater than or equal to the tasks length.

---

## 5. Machine-Readable JSON Mode

The `--json` flag can be appended to the following commands to output pure, valid, raw JSON (ideal for CI/CD, automation scripts, and coding agents):

```bash
npm run mq -- list --json
npm run mq -- next --json
npm run mq -- doctor --json
npm run mq -- history --json
npm run mq -- templates --json
npm run mq -- export --json
```

* **No Emojis:** Pure JSON output only.
* **No Dividers:** No markdown tables, lines, or decorative dashes.
* **Error Preservation:** If an error occurs, it is output as a JSON object (e.g. `{"error": "Message"}`) with exit code 1.

---

## 6. Enhanced `add` Flags

Command arguments for `add` support advanced customization overrides:

* `--mode governed` or `--mode autopilot`: Maps task override to `mode_override` (defaults to `null` which inherits active global queue mode).
* `--depends-on 001,002`: Splits comma-separated IDs into task dependencies.
* `--no-validation`: Disables automatic task validation steps by setting `validation_required` to `false`.
* `--no-confirmation`: Disables human approval checks for this task (`human_confirmation_required: false`).
  * **Warning:** In human-interactive mode, using `--no-confirmation` will print a prominent safety warning.

---

## 7. Lightweight Git Diff Logger

When a task is marked complete, `scripts/complete-task.mjs` spawns `git status --porcelain` in the background to capture lightweight change details:

```yaml
git_changed_files:
  - scripts/missionqueue.mjs
git_diff_summary:
  added: 1
  modified: 0
  deleted: 0
  renamed: 0
```

* Task completion **does not depend** on Git. If Git is not installed or unavailable in the environment, the task is still completed successfully, writing empty arrays/counts and adding a warning note.

---

## 8. Local Diagnostic Self-Tests

Verify the validator, cycle detector, bounds checking, and argument parsing logic at any time without mutating your active `queue.yaml`:

```bash
npm run test:self
```

---

## 9. Autopilot Safety Warning

> [!WARNING]
> Autopilot mode executes code edits automatically without stopping for human confirmations.
> Only use Autopilot mode for low-risk, self-contained tasks (e.g. documentation updates, unit test suites). Never run autopilot tasks on database schema changes or deep system refactoring without a backup or active git branch staging.


---

## 1. Central CLI Entrypoint

The main CLI can be invoked directly after installing, or via `npm run`:

```bash
# Using npm script shortcut
npm run mq -- <command> [options]

# Using global command (if installed via npm link / globally)
missionqueue <command> [options]
```

### Supported Commands

| Command | Action | Supported Flags | Description |
| :--- | :--- | :--- | :--- |
| `help` | Show Help Guide | None | Prints the CLI reference, examples, and autopilot safety warnings. |
| `init` | Initialize Queue | None | Sets up `.agent/queue/queue.yaml` and prompt directories if they don't exist. |
| `validate` | Validate Queue Schema | None | Performs schema validations on the active queue. |
| `list` | List Checklist | `--json` | Lists all tasks, active modes, indexes, next runnable task, and completion percentages. |
| `next` | Get Next Task | `--json` | Outputs details (or JSON object) of the next runnable pending task. |
| `add` | Append New Task | `--title`, `--type`, `--priority`, `--prompt`, `--mode`, `--depends-on`, `--no-validation`, `--no-confirmation` | Dynamically appends a task to the queue and auto-validates. |
| `complete` | Mark Task Complete | None | Marks task as completed, recalculates current index, and logs git diff status metadata. |
| `fail` | Mark Task Failed | None | Marks task as failed and logs error context. |
| `reset` | Reset Queue | None | Resets current index to 0 and marks all tasks back to `pending`. |
| `doctor` | Health Diagnostic | `--json` | Runs deep folder, script, gitignore, and private reference scans. |
| `history` | Inspect Log History | `--json` | Shows completed and failed task tallies and historical notes. |

---

## 2. Stronger Schema & Dependency Validation

The queue validator (`scripts/lib/queue-utils.mjs`) is hardened to detect structural, dependency, and state errors:

* **Circular Dependencies:** Depth-first cycle detection checks for circular reference chains and fails with a traceback (e.g. `Circular dependency detected: 001 -> 002 -> 003 -> 001`).
* **Self-Dependencies:** Fails if a task ID is declared in its own `depends_on` list.
* **Duplicate Dependencies:** Fails if `depends_on` references the same task ID multiple times.
* **Non-existent Dependencies:** Fails if a task depends on an ID not registered in the active queue tasks list.
* **Failed/Skipped Prerequisites:** Fails if a task depends on a task whose status is `failed` or `skipped`.
* **Out-of-bounds Indexing:** Fails if `current_index` is negative or greater than or equal to the tasks length.

---

## 3. Machine-Readable JSON Mode

The `--json` flag can be appended to the following commands to output pure, valid, raw JSON (ideal for CI/CD, automation scripts, and coding agents):

```bash
npm run mq -- list --json
npm run mq -- next --json
npm run mq -- doctor --json
npm run mq -- history --json
```

* **No Emojis:** Pure JSON output only.
* **No Dividers:** No markdown tables, lines, or decorative dashes.
* **Error Preservation:** If an error occurs, it is output as a JSON object (e.g. `{"error": "Message"}`) with exit code 1.

---

## 4. Enhanced `add` Flags

Command arguments for `add` support advanced customization overrides:

* `--mode governed` or `--mode autopilot`: Maps task override to `mode_override` (defaults to `null` which inherits active global queue mode).
* `--depends-on 001,002`: Splits comma-separated IDs into task dependencies.
* `--no-validation`: Disables automatic task validation steps by setting `validation_required` to `false`.
* `--no-confirmation`: Disables human approval checks for this task (`human_confirmation_required: false`).
  * **Warning:** In human-interactive mode, using `--no-confirmation` will print a prominent safety warning.

---

## 5. Lightweight Git Diff Logger

When a task is marked complete, `scripts/complete-task.mjs` spawns `git status --porcelain` in the background to capture lightweight change details:

```yaml
git_changed_files:
  - scripts/missionqueue.mjs
git_diff_summary:
  added: 1
  modified: 0
  deleted: 0
  renamed: 0
```

* Task completion **does not depend** on Git. If Git is not installed or unavailable in the environment, the task is still completed successfully, writing empty arrays/counts and adding a warning note.

---

## 6. Local Diagnostic Self-Tests

Verify the validator, cycle detector, bounds checking, and argument parsing logic at any time without mutating your active `queue.yaml`:

```bash
npm run test:self
```

---

## 7. Autopilot Safety Warning

> [!WARNING]
> Autopilot mode executes code edits automatically without stopping for human confirmations.
> Only use Autopilot mode for low-risk, self-contained tasks (e.g. documentation updates, unit test suites). Never run autopilot tasks on database schema changes or deep system refactoring without a backup or active git branch staging.
