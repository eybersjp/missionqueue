# Agent Integration Guide

This guide explains how to connect and coordinate an AI coding assistant (like Claude Code, Copilot, or Gemini) with the MissionQueue framework.

---

## What the Scripts Do and Do Not Do
- **They Do:** Update status metadata inside `queue.yaml` and logs in `completed.yaml` and `failed.yaml`.
- **They Do Not:** Generate code, run builds, or edit application logic. Execution is performed entirely by the AI agent reading your instructions.

---

## Workflow Integration Flow

### 1. Initiating the Session
The developer prepares a queue configuration `.agent/queue/queue.yaml` using one of the templates in `.agent/queue/templates/`.

### 2. Instructing the Agent
To start processing tasks, provide the AI agent with one of the prompt templates from the `prompts/` directory:
- **For Governed Mode:** Copy and paste the prompt in [prompts/governed-task-runner.md](../prompts/governed-task-runner.md).
- **For Autopilot Mode:** Copy and paste the prompt in [prompts/autopilot-task-runner.md](../prompts/autopilot-task-runner.md).

---

## Guided Mode Execution Detail

### Starting Governed Mode
When you run the Governed Task Runner prompt, the agent:
1. Runs `npm run validate` to ensure YAML compliance.
2. Runs `npm run queue:next` to get the next task details.
3. Inspects the repository and returns a structured **Implementation Proposal** (detailing affected files, assumptions, code changes, and validation commands).
4. Waits for your approval before making any changes.

After approval, the agent writes code, verifies it with builds/tests, and advances state:
```bash
npm run queue:complete -- <TASK_ID> "Note describing changes"
```

---

## Autopilot Mode Execution Detail

### Starting Autopilot Mode
When you run the Autopilot Task Runner prompt, the agent:
1. Runs `npm run validate` and `npm run queue:next`.
2. Inspects task safety (halts if changes require file deletion, schema updates, auth alterations, package installations, or secret editing).
3. Writes code, executes validations, and completes task:
   ```bash
   npm run queue:complete -- <TASK_ID> "Note"
   ```
4. If validation fails, attempts one fix, then fails the task and halts:
   ```bash
   npm run queue:fail -- <TASK_ID> "Reason"
   ```

---

## Stopping and Resuming
If a task fails:
1. Fix the error reported in the terminal or detailed in `.agent/queue/failed.yaml`.
2. Reset the task status:
   ```bash
   npm run queue:reset -- <TASK_ID>
   ```
3. Re-run `npm run validate` to ensure formatting is correct.
4. Prompt the agent to resume execution.
