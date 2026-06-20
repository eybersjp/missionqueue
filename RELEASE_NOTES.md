# Release Notes - v1.0.0

We are excited to announce the initial release of **MissionQueue (v1.0.0)**, a dual-mode AI development queue framework for governed and automatic web application workflows.

---

## What Problem MissionQueue Solves
When building applications with AI coding assistants, developers often experience context loss, repeating instructions, and accidental overrides of codebase components. 

MissionQueue solves these issues by letting you stage your development checklist in a single, schema-validated configuration file (`queue.yaml`). Your AI agent reads, implements, validates, and logs task completions sequentially, ensuring code quality and safety rules are checked at every step.

---

## Key Features in v1.0.0
- **Governed Mode (Default):** Step-by-step confirmation gates. The agent must present a proposal (detailing affected files, assumptions, code changes, and validation tests) and wait for approval before editing any files.
- **Autopilot Mode:** Automatic task execution, skipping confirmations for low-risk actions. High-risk operations (such as file deletions or auth alterations) automatically trigger safety halts.
- **YAML & Schema Validation:** Built-in CLI scripts to validate the syntax of all YAML configurations and verify example file structures against the schema.
- **Queue State Utilities:** State scripts (`queue:next`, `queue:complete`, `queue:fail`, `queue:reset`) to easily advance the queue or log failures.
- **Prompt Library:** Pre-authored prompt templates for executing tasks, inspecting repositories, and resolving validation failures.
- **Workflow Templates:** Starter templates for common workflows (SaaS MVP, bug-fix, ui-redesign, database migration).

---

## Target Audience
- **Beginner Developers & Solo Founders:** Prevents accidental repository damage using a protective default mode and Git checkpoint reminders.
- **Agencies & Teams:** Standardizes agent interaction patterns across multiple developers.

---

## Out of Scope (Version 1.0)
- Native mobile applications.
- Desktop applications.
- Embedded or hardware-specific systems.
- Blockchain-specific platforms.

---

## Known Limitations
- The runner scripts manage queue metadata and status files but do not write code or run builds by themselves. They act as coordination utilities for AI agents.
- Autopilot Mode relies on the AI agent adhering to the safety guidelines documented in `.agent/workflows/missionqueue-autopilot.md`.

---

## Recommended First Workflow
1. Run `npm install` followed by `npm run validate`.
2. Inspect the active queue using `npm run queue:next`.
3. Copy-paste the governed task runner prompt from `prompts/governed-task-runner.md` into your assistant interface to run task `001`.
4. Re-run `npm run validate` to confirm queue health.

---

## Next Planned Improvements
- Integration of a command-line interface (CLI) to initialize queues.
- Integration of GitHub Actions for automated continuous integration checking.
- Stronger schema checks and task history logs.
