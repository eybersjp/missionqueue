# Governed Mode Specification

Governed Mode is the default execution mode of the Mission Queue system. It is designed to preserve developer control, enforce architecture guidelines, and prevent accidental repository damage.

---

## Purpose
To protect developers (especially beginners and solo founders) by introducing explicit review gates before any code-generation or file-system changes are executed.

---

## Mode Configuration
Governed Mode is active by default. You can explicitly set the `active_mode` parameter in `.agent/queue/queue.yaml`:
```yaml
version: 1
active_mode: governed
current_index: 0
```

To override a specific task to run in Governed Mode, even if the queue is running in Autopilot Mode:
```yaml
tasks:
  - id: "005"
    title: "Implement payment database table"
    type: "database"
    priority: "critical"
    status: "pending"
    mode_override: governed
    depends_on: []
    validation_required: true
    human_confirmation_required: true
    prompt: "Add a schema change for user subscriptions."
```

---

## Analysis-First Process
For every task executed under Governed Mode, the agent must follow a strict sequential workflow:

```mermaid
graph TD
    A[Read Task] --> B[Inspect Repository]
    B --> C[Identify Affected Files]
    C --> D[State Assumptions & Architecture]
    D --> E[Propose Code Delta & List Risks]
    E --> F[List Validation Commands]
    F --> G[Wait for User Approval]
    G -- Denied/Edit --> B
    G -- Confirmed --> H[Write Code]
    H --> I[Execute Validation]
```

1. **Inspect Repository:** Locate the current implementation files and detect dependencies.
2. **Identify Affected Files:** Explicitly list which files will be created, updated, or deleted.
3. **State Assumptions:** Document the context and structural assumptions.
4. **Propose Code Delta:** Present the exact changes to be made.
5. **List Risks:** Warn about any potential side effects, dependency issues, or database implications.
6. **List Validation Commands:** Show the user exactly which test/build commands will run after implementation.
7. **Wait for Approval:** Halt execution and wait for the user to review and confirm the plan.

---

## Required Approval Gates
In Governed Mode, the agent **must** ask for explicit confirmation before doing any of the following:
- Writing or modifying any application code.
- Deleting files or directories.
- Modifying database schemas or models.
- Changing authentication pathways, OAuth settings, or API key usage.
- Installing, updating, or deleting package manager dependencies.
- Editing configuration files (`package.json`, `tsconfig.json`, etc.).
- Deploying code or scripts.

---

## Validation Expectations
- The agent runs validation commands immediately after implementing the approved code changes.
- Validation results are output directly to the terminal.
- If validation fails, the runner logs the error details, marks the task `failed` in `failed.yaml`, and stops.
- Even if validation passes, the runner **must** wait for user confirmation before moving to the next task (`continue_after_successful_validation: false`).

---

## Best Use Cases
- Critical feature additions.
- Database model modifications.
- Authentication/authorization flow updates.
- Structural refactors.
- Tasks executed by beginner developers or teams onboarding new members.

---

## Risks
- **Developer Fatigue:** Since the runner asks for confirmation before writing code and again before starting the next task, developers must remain engaged. For trivial, repetitive tasks, users can temporarily transition to `autopilot` mode.
- **Unverified Assumptions:** If the developer approves a bad proposal, bugs can still slip through. The developer should actively review the agent's proposed code delta.
