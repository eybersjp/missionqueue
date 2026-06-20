# MissionQueue System Architecture

This document outlines the design layers of the MissionQueue framework and illustrates how data, validation checks, and prompts interact during the development lifecycle.

---

## Architecture Diagram

```mermaid
flowchart TD
  User[User] --> Queue[queue.yaml]
  Queue --> Validate[npm run mq -- validate]
  Validate --> Next[npm run mq -- next]
  Next --> Mode{Effective Mode}
  Mode --> Governed[Governed Mode]
  Mode --> Autopilot[Autopilot Mode]
  Governed --> Approval[Human Approval]
  Approval --> Implement[Agent Implements]
  Autopilot --> Safety[Safety Checks]
  Safety --> Implement
  Implement --> ProjectValidation[Project Validation]
  ProjectValidation --> Complete[npm run mq -- complete]
  ProjectValidation --> Fail[npm run mq -- fail]
```

---

## System Layers

MissionQueue is organized into several independent layers:

### 1. Queue File Layer
The core data source of the system.
- `queue.yaml` stores the task checklist, current execution index, active mode, and safety rules.
- `completed.yaml` and `failed.yaml` act as log logs for success and failure history.

### 2. Validation Layer
Enforces syntactic correctness and structural rules.
- `queue.schema.json` defines constraints for tasks, priorities, types, overrides, and statuses.
- `validate-queue.mjs`, `validate-all-yaml.mjs`, and `validate-examples.mjs` evaluate active configurations, template files, and examples against the schema.

### 3. Central CLI & State-Management Scripts
Standard command wrapper and Node.js utilities that read and update the queue:
- `missionqueue.mjs` (CLI Entrypoint) acts as the central router forwarding requests to underlying scripts.
- `next-task.mjs` reads the active task.
- `complete-task.mjs` (runs git status porcelains) and `fail-task.mjs` transition statuses and write logs.
- `reset-task.mjs` reverts task states back to `pending`.
- `add-task.mjs` appends new tasks with strict dependency checks.
- `doctor.mjs` audits system structure and scans for private/local references.

### 4. Workflow Contract Layer
Operational steps defined inside `.agent/workflows/` that tell coding agents how to behave during runs:
- `missionqueue-governed.md` defines proposal and approval requirements.
- `missionqueue-autopilot.md` defines automatic implementation rules and safety halts.
- `missionqueue-runner.md` defines the execution loop.
- `missionqueue-task-contract.md` and `missionqueue-validation-contract.md` define prompt structure and testing policies.

### 5. Prompt Layer
Pre-authored prompt templates in the `prompts/` directory. These are copy-pasted into assistant chats to coordinate governed runs, autopilot runs, repository audits, and validation error repairs.

### 6. Agent Context Layer
Guidance files in `.context/` (`system_prompt.md`, `coding_style.md`, `missionqueue_agent.md`) that establish agent identity, styling guidelines, and web application scope constraints.

### 7. Documentation & Examples Layer
User-facing manuals in `docs/` and template queues in `examples/` and `.agent/queue/templates/` that guide setup and workflow configuration.

### 8. Project Template Pack Layer
Five pre-built project workflow templates in the `templates/` directory covering common web app and API patterns:
- `nextjs-app/` — Next.js application workflow.
- `vite-react-app/` — Vite + React SPA workflow.
- `express-api/` — Express REST API workflow.
- `fullstack-saas/` — SaaS full-stack workflow with auth and E2E testing.
- `docs-site/` — Documentation site workflow.

Each template includes a `queue.yaml` (validated against the schema) and a `README.md`. Templates are listed via `mq templates`, applied via `mq use-template`, and validated via `npm run validate:templates`.

### 9. Export Layer
The export script (`export-queue.mjs`) generates a portable snapshot of the active queue state in human-readable, JSON, or Markdown report format. Exports can be written to a file with `--output <path>`. This layer is read-only and never modifies `queue.yaml` or log files.
