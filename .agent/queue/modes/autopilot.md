# Autopilot Mode Specification

Autopilot Mode is designed for high-speed, sequential task execution. In this mode, the agent processes development tasks automatically without prompting for confirmation before making code changes.

---

## Purpose
To allow experienced developers, solo builders, and teams to rapidly build web applications by staging multiple instructions and executing them automatically, keeping cycle times low while ensuring all validations pass.

---

## Beginner-Safe Warning
> [!WARNING]
> Autopilot Mode is extremely powerful and has the capability to write and modify files automatically. 
> **Never run Autopilot Mode on production repositories or branches that contain uncommitted work.**
> Before running Autopilot Mode, ensure you commit your current work:
> ```powershell
> git status
> git add .
> git commit -m "chore: checkpoint before mission queue run"
> ```
> Or create a backup branch:
> ```powershell
> git checkout -b backup-before-mission-queue
> ```

---

## Mode Configuration
To activate Autopilot globally, set the `active_mode` parameter in `.agent/queue/queue.yaml`:
```yaml
version: 1
active_mode: autopilot
current_index: 0
```

To override a single task to run in Autopilot Mode:
```yaml
tasks:
  - id: "004"
    title: "Implement button component"
    type: "ui"
    priority: "medium"
    status: "pending"
    mode_override: autopilot
    depends_on: []
    validation_required: true
    human_confirmation_required: false
    prompt: "Create a reusable PrimaryButton component."
```

---

## Allowed Actions
Autopilot Mode can perform these actions automatically without requiring confirmation:
- Creating new source code, asset, or styling files.
- Editing existing application files.
- Refactoring small, well-bounded helper functions or modules.
- Creating test files (unit, integration, end-to-end) and adding test suites.
- Creating non-destructive database migrations (e.g. creating a new table).
- Generating project and API documentation.
- Running validation commands and scripts.
- Updating the queue configuration status and writing to `completed.yaml`.

---

## Blocked Actions (Automatic Halts)
Even when running in Autopilot Mode, the runner **must** immediately pause and ask for human approval before attempting to:
- Delete any file or directory.
- Install third-party packages or modify dependencies in `package.json`/`requirements.txt`.
- Modify authentication pathways or security authorization logic.
- Change production deployment workflows, configs, or infrastructure files.
- Execute destructive database migrations (e.g. `DROP TABLE`, `DROP COLUMN`).
- Alter files outside the repository root.
- Read or edit sensitive environment variables (e.g. `.env` files).

---

## Stop Conditions
The execution loop will instantly halt under the following conditions:
1. **Any Validation Failures:** A validation command (e.g., test runner or compiler) fails with a non-zero exit code.
2. **Blocked task:** A task dependency is missing or failed.
3. **Execution Errors:** The runner encounters syntax, type, or system errors during run-time.
4. **Safety Violation:** The agent hits any of the blocked actions listed above.

---

## Validation Expectations
Autopilot Mode demands strict validation. After a task is implemented:
- The runner must run compile/lint/test commands.
- If all checks pass, the task is marked as `completed`.
- If any check fails, the task is marked `failed`, changes are logged, and the queue stops. The agent is **never** allowed to skip validation steps or remove failing tests to bypass validation.

---

## Best Use Cases
- Implementing pre-designed UI components.
- Writing boilerplate tests or utilities.
- Refactoring internal implementations of isolated functions.
- Updating markdown documentation files.

---

## Risks
- **Cascading Errors:** If validation is weak, a bug introduced in one task could propagate to subsequent tasks.
- **Accidental Rewrites:** If the task prompt is vague, the agent may modify more code than necessary. Keep prompts precise.
