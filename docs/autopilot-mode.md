# Autopilot Mode User Guide

Autopilot Mode in MissionQueue is designed for high-speed, sequential task execution. In this mode, the agent processes development tasks automatically without prompting for confirmation before making code changes.

---

## Safety & Warnings

> [!WARNING]
> Autopilot Mode grants the agent write access to files in the repository. It will implement, modify, and create code automatically.
> **Do not run Autopilot Mode on production-sensitive branches or workspaces with uncommitted work.**

### Recommended Git Workflow
Before using Autopilot Mode on an existing project, create a checkpoint:
```bash
git status
git add .
git commit -m "chore: checkpoint before mission queue run"
```

Or create a backup branch:
```bash
git checkout -b backup-before-mission-queue
```

---

## Configuring Autopilot Mode

### Switching Global Mode
To run the queue in Autopilot, update `.agent/queue/queue.yaml` with:
```yaml
# Set active_mode to autopilot
version: 1
active_mode: autopilot
current_index: 0
```

### Switching Task-Level Mode
If you want to keep the queue in Governed Mode but execute a specific task automatically, add `mode_override: autopilot` to that task:
```yaml
tasks:
  - id: "002"
    title: "Generate mock data arrays"
    type: "setup"
    priority: "low"
    status: "pending"
    mode_override: autopilot
    depends_on: []
    validation_required: true
    human_confirmation_required: false
    prompt: "Create src/mocks/data.js containing mock arrays for products."
```

---

## Mode Rules and Limits

### Allowed (Automatic)
The agent will execute these tasks without asking for confirmation:
- Creating new files.
- Editing existing files.
- Refactoring helper utilities.
- Adding unit/integration test suites.
- Creating non-destructive schemas or documentation.

### Blocked (Forced Halts)
The agent will automatically halt and request user confirmation before:
- Deleting files or modules.
- Installing third-party packages or modules.
- Modifying authentication or authorization paths.
- Changing production deployment variables or configurations.
- Changing billing or payment code.
- Altering files outside the project root.
