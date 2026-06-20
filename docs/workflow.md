# Agent Workflow & Lifecycle

This document explains the lifecycle of a task and the step-by-step runner workflow implemented by coding agents using the MissionQueue framework.

---

## Task Lifecycle States
Each task in the queue transitions through these statuses:

```mermaid
stateDiagram-v2
    [*] --> pending : Added to Queue
    pending --> analyzing : Read by Runner
    analyzing --> awaiting_confirmation : Proposal Ready (Governed)
    awaiting_confirmation --> implementing : Approved by User
    analyzing --> implementing : Auto-Transition (Autopilot)
    implementing --> validating : Code Written
    validating --> completed : Validation Passed
    validating --> failed : Validation Failed
    completed --> [*]
    failed --> [*]
```

- **pending:** The task is waiting in the queue to be executed.
- **analyzing:** The agent is currently inspecting files and matching dependencies.
- **awaiting_confirmation:** The agent has created a proposal and is waiting for user approval.
- **implementing:** The agent is writing or modifying code files.
- **validating:** The agent is executing build/compile/test scripts to verify correctness.
- **completed:** Task successfully passed validation and changes were logged.
- **failed:** A validation script failed. The queue halts until the issue is fixed.
- **skipped:** The task was deliberately marked skipped by the user.
- **blocked:** A prerequisite task in `depends_on` is not yet completed.

## Queue and Agent Lifecycle Integration

The diagram below shows how the queue status transitions are synchronized with the steps of the AI agent's execution loop:

| Queue Task Status | Agent Lifecycle Action | Operations Performed |
| :--- | :--- | :--- |
| `pending` | **1. Read Configuration & 2. Determine Mode** | Agent detects task attributes and mode using `npm run mq -- next`. |
| `analyzing` | **3. Check Dependencies & 4. Analyze Repo** | Agent checks prerequisite statuses and performs read-only codebase analysis. |
| `awaiting_confirmation` | **5. Mode Transition (Governed Proposal)** | Agent halts, outputs proposal details, and waits for user's `Approve` or `Reject` input. |
| `implementing` | **6. Implement Changes** | Agent writes code, updates styling, or creates new files. |
| `validating` | **7. Run Validation** | Agent runs test scripts, type checking, or compile builds. |
| `completed` | **8. Finalize State (Success)** | Agent updates status using `npm run mq -- complete <task_id> "Note"`. |
| `failed` | **8. Finalize State (Failure)** | Agent logs validation logs using `npm run mq -- fail <task_id> "Error"`. |

---

## Agent Step-by-Step Execution Loop

For each task in the queue, the agent executes the following steps:

### 1. Read configuration
The agent reads `.agent/queue/queue.yaml` and identifies the task matching `current_index` or queries `npm run mq -- next`.

### 2. Determine execution mode
The agent checks for a task-level `mode_override`. If present, it uses it; otherwise, it defaults to the global `active_mode`.

### 3. Check dependencies
The agent parses `depends_on`. If any dependency ID is not marked `completed` in `queue.yaml` or completed logs, the agent updates the status to `blocked`, alerts the user, and stops.

### 4. Analyze repository
The agent inspects current directories, files, package configs, and lockfiles to locate relevant architectures or packages.

### 5. Mode transition logic
- **If Governed Mode:** The agent transitions task status to `analyzing`, states assumptions, identifies files to change, lists risks, outlines validation scripts, and outputs a proposal. It then sets status to `awaiting_confirmation`, halts, and waits for the user to reply: "Approved" or "Reject".
- **If Autopilot Mode:** The agent transitions task status to `implementing`, documents assumptions internally, and proceeds directly to implementation (unless a blocked action is detected, such as file deletion or auth changes, which forces a halt).

### 6. Implement changes
The agent creates or edits the files to complete the prompt instructions.

### 7. Run validation
If `validation_required` is `true`, the agent sets status to `validating` and runs compilation, lint, and test scripts (e.g. `npm test` or `npm run validate`).

### 8. Finalize state
- **On Success:** The agent runs `npm run mq -- complete <task_id> "Details"` to append task metadata and git diff status summaries (added/modified/deleted/renamed file counts and paths) to `.agent/queue/completed.yaml`, update task status in `queue.yaml` to `completed`, and increment `current_index`.
- **On Failure:** The agent runs `npm run mq -- fail <task_id> "Details"` to append failure logs to `.agent/queue/failed.yaml`, mark the task `failed` in `queue.yaml`, and stop.

---

## Queue Monitoring & History

To track progress and view task results, developers and agents can run the following visibility commands:

- **Check Active Checklist (`npm run mq -- list`):**
  Prints the active task checklist, current index, execution mode, completion percentage, and alerts you if any pending task is currently `Blocked` by incomplete dependencies.
- **Inspect Historical Worklog (`npm run mq -- history`):**
  Reads the logs in `completed.yaml` and `failed.yaml` to summarize completed tasks (including notes, timestamps, and git changes) and failed tasks (with error reasons and recovery steps).

---

## Starting a New Project with a Template

For new projects, use a project workflow template to skip manual queue authoring:

```bash
# List available template packs
npm run mq -- templates

# Initialize with a Next.js template
npm run mq -- init --template nextjs-app

# Or apply a template to an existing MissionQueue setup
npm run mq -- use-template nextjs-app
```

The template provides a ready-to-execute task list tailored to the project type. After applying, validate the queue to confirm it loaded correctly:

```bash
npm run validate
```

Then check the next task and start the first execution loop:

```bash
npm run mq -- next
```
