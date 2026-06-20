# Agent & Framework Contracts

This document explains the technical contracts between the developer, the AI agent, and the MissionQueue framework.

---

## 1. Task Contract
Every task in the queue must contain a complete, valid structure:
- **Prerequisite Validation:** Prerequisite tasks listed in `depends_on` must be completed before the current task is run.
- **Attributes:** Must include `id`, `title`, `type`, `priority`, `status`, `mode_override`, `depends_on`, `validation_required`, `human_confirmation_required`, and `prompt`.
- **Guidelines:** Detailed in [.agent/workflows/missionqueue-task-contract.md](../.agent/workflows/missionqueue-task-contract.md).

---

## 2. Validation Contract
All code modifications must be verified:
- **Build Checks:** The agent must confirm the application builds and lints successfully.
- **Test Integrity:** The agent is strictly forbidden from removing, modifying, or disabling test cases to get validation to pass.
- **Rules:** Detailed in [.agent/workflows/missionqueue-validation-contract.md](../.agent/workflows/missionqueue-validation-contract.md).

---

## 3. Mode Contract
Enforces behavioral transitions:
- **Governed Mode:** Step-by-step confirmation before writing code, after implementation, and before proceeding to subsequent tasks.
- **Autopilot Mode:** Automatic task execution, with a fallback to Governed Mode for any high-risk changes.

---

## 4. Safety Stop Contract
The agent must halt immediately and ask for user approval if the task requires:
- Deleting files.
- Modifying authentication or authorization logic.
- Making destructive database changes (dropping tables/columns).
- Modifying payment, billing, or subscription flows.
- Modifying production deployment paths.
- Creating or reading secrets or environment credentials.
- Modifying files outside the workspace root.

---

## 5. Completion and Failure Logging
Every task state change must write metadata logs:
- **Completed Log:** Metadata detailing task index, completion date, mode used, files changed, tests run, and developer notes is logged in `completed.yaml`.
- **Failed Log:** Error messages, failure reasons, tests run, and recovery advice is logged in `failed.yaml`.
