# Prompt Library Reference

This library outlines the copy-paste prompt templates located in the `prompts/` folder and explains when developers should use them.

---

## Library Contents

### 1. [prompts/governed-task-runner.md](../prompts/governed-task-runner.md)
- **When to Use:** Use this when you want to execute the next task in the queue with full review.
- **Workflow Action:** Tells the agent to inspect the queue, analyze the codebase, draft a proposal, and halt for approval before writing any code.

### 2. [prompts/autopilot-task-runner.md](../prompts/autopilot-task-runner.md)
- **When to Use:** Use this when you want to execute the next task automatically without routine confirmations.
- **Workflow Action:** Tells the agent to check safety, write code, run verification, and log success/failure automatically (halting only for high-risk operations).

### 3. [prompts/queue-maintainer.md](../prompts/queue-maintainer.md)
- **When to Use:** Use this to verify the structural health and sanity of your active queue configuration.
- **Workflow Action:** Instructs the agent to validate all YAML files, check dependency links for missing or circular associations, and recommend cleanup.

### 4. [prompts/repository-inspector.md](../prompts/repository-inspector.md)
- **When to Use:** Use this when setting up a new repository or onboarding the framework onto an existing codebase.
- **Workflow Action:** Instructs the agent to detect package managers, folders, routers, UI setups, APIs, databases, and authentication, and generate a tailored starter `queue.yaml` file.

### 5. [prompts/validation-fixer.md](../prompts/validation-fixer.md)
- **When to Use:** Use this when a task fails validation and the queue runner halts.
- **Workflow Action:** Guides the agent through identifying the root cause, proposing a minimal scoped fix, and executing tests without disabling checks.
