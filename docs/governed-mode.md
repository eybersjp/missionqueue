# Governed Mode User Guide

Governed Mode is the default execution mode of the MissionQueue framework. It enforces step-by-step review gates to protect the project from unintended changes.

---

## Why Governed Mode is the Default
Governed Mode is active by default to prevent accidental damage to source code repositories, especially for beginners and solo builders. It prevents the agent from writing files or installing dependencies without explicit human consent.

---

## Process Workflow
When processing a task in Governed Mode, the agent goes through these steps:

1. **Analysis:** The agent reads the prompt (via `npm run queue:next`), inspects the current repository state, and identifies which files are impacted.
2. **Proposal:** The agent writes a proposal listing:
   - Assumptions made.
   - Files to modify, create, or delete.
   - Proposed code modifications.
   - Safety risks.
   - Validation commands to run.
3. **Approval Gate:** The agent halts execution and waits for your input.
4. **Execution:** Once approved, the agent writes the code and runs the validation.
5. **Next-Task Gate:** Even if validation passes, the agent waits for approval before starting the next task.

---

## Configuring Governed Mode

### Switching Global Mode
To run the queue in Governed Mode, verify `.agent/queue/queue.yaml` has:
```yaml
# Set active_mode to governed
version: 1
active_mode: governed
current_index: 0
```

### Switching Task-Level Mode
If the global mode is set to `autopilot`, you can secure a specific task (such as a database schema change) by adding `mode_override: governed` to it:
```yaml
tasks:
  - id: "003"
    title: "Configure authentication rules"
    type: "security"
    priority: "critical"
    status: "pending"
    mode_override: governed
    depends_on: ["002"]
    validation_required: true
    human_confirmation_required: true
    prompt: "Modify auth checks inside src/middleware/auth.js."
```

---

## How to Interact with Governed Mode Gates
When the agent halts at an approval gate, you can respond with:
- **Proceed/Approve:** Let the agent execute the proposed changes.
- **Edit/Revise:** Instruct the agent to adjust its proposal (e.g. *"Modify the proposal to use CSS variables instead of tailwind styling."*).
- **Cancel:** Halt the task and reset the queue.
