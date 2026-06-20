# Frequently Asked Questions (FAQ)

This document answers common questions about the MissionQueue framework, its modes, safety behaviors, and integrations.

---

### Is MissionQueue an AI agent?
No. MissionQueue is a lightweight, file-based configuration and validation framework designed to coordinate and guide AI coding agents. It provides structure, rules, and scripts, but it does not execute tasks or call LLMs directly.

### Does MissionQueue write code by itself?
No. MissionQueue does not write code, run builds, or perform automated refactoring. AI coding agents (or developers) read the queue, execute the work, and use the state-management scripts to update the task status.

### What is Governed Mode?
Governed Mode is the default execution mode designed for high safety and control. In Governed Mode, the agent is required to write and submit a detailed implementation proposal (detailing affected files, assumptions, code changes, and validation tests) and wait for human approval before modifying any files.

### What is Autopilot Mode?
Autopilot Mode is an execution mode that allows the agent to edit files and proceed with tasks automatically without waiting for manual human approval. However, it enforces strict safety gates and requires the agent to halt immediately if a task involves high-risk actions (such as file deletions or authentication logic changes).

### Which mode should beginners use?
Beginners should always use **Governed Mode**. It provides a safety net by forcing the agent to explain its planned changes first, giving the developer an opportunity to review the plan, catch errors, and learn the implementation steps before code is modified.

### Can I use this with any coding agent?
Yes. MissionQueue is designed to be coding-agent-agnostic. Any AI coding assistant (such as GitHub Copilot, Cursor, Gemini, Claude, or custom agent systems) can use the rules, templates, and prompts provided in this repository to read and execute tasks.

### Can I use this outside Antigravity?
Yes. Although MissionQueue features Antigravity-style workflows and context files, the core configuration, schema validation, and state scripts are standard Node.js/YAML files that can be run in any terminal or integrated with other agent frameworks.

### Does it support mobile apps?
In Version 1.0, native mobile applications are out of scope. The templates and rules are optimized for web applications (SaaS apps, admin portals, API-backed sites). However, you can write custom queue rules for mobile apps if desired.

### Does it support desktop apps?
No. Native desktop applications are out of scope for Version 1.0. The framework's default guidelines focus on web application stacks.

### Does it support multiple repositories?
Version 1.0 is designed to run within a single repository context. Support for cross-repository orchestration is planned for Version 2.0.

### What happens when validation fails?
If queue validation fails (e.g. schema invalid, syntax error, or cyclic dependency), the runner scripts will output descriptive errors. For circular dependencies, it prints the exact cycle path (e.g. `Circular dependency detected: 001 -> 002 -> 003 -> 001`). You can use the repair prompt (`prompts/validation-fixer.md`) to guide the AI agent in resolving the validation errors.

### Can I edit queue.yaml manually?
Yes. `queue.yaml` is a plain text YAML file. Developers can add, remove, or modify tasks and priorities directly using any text editor. After editing manually, run `npm run mq -- validate` to verify the configuration syntax is still valid.

### What is the new `mq` CLI wrapper?
MissionQueue v1.2.0 introduces the `missionqueue` CLI (aliased to `mq` in package scripts). Instead of running individual scripts under `scripts/`, you can use `npm run mq -- <command>` to run commands like `list`, `next`, `doctor`, `add`, and `complete` from a single entrypoint.

### Does JSON mode support automated pipelines?
Yes. Passing the `--json` flag to `list`, `next`, `doctor`, and `history` outputs pure, valid JSON with no emojis, lines, or decorative dashes, making it suitable for script ingestion, CI/CD runners, and automated agents.

### How does Git change logging work?
When you mark a task complete (`npm run mq -- complete <task_id>`), the script runs `git status --porcelain` in the background to log the list of changed files and counts of added, modified, deleted, and renamed files into `.agent/queue/completed.yaml`. This happens automatically and silently without disrupting task completion if Git is not installed.

### Should I commit before Autopilot Mode?
Yes, absolutely. You should always create a clean Git commit before letting an agent run in Autopilot Mode. This ensures that you can easily discard changes (`git reset --hard`) if the agent makes undesirable modifications.

### What are project workflow templates?
MissionQueue v1.3.0 ships five pre-built workflow template packs for common web project types (Next.js, Vite React, Express API, Fullstack SaaS, and Docs Site). Each template contains a ready-to-use `queue.yaml` with task sequences tailored to that stack. Use `npm run mq -- templates` to list available templates and `npm run mq -- use-template <name>` to apply one.

### Can I apply a template to an existing project that already has a queue?
Yes, but you need to use the `--force` flag: `npm run mq -- use-template <name> --force`. This will overwrite your current `queue.yaml` with the template. The completed and failed log files are **never** overwritten by any template command. Backup your current queue configuration before using `--force`.

### Can I initialize a new project directly with a template?
Yes. Pass the `--template <name>` flag to `init`: `npm run mq -- init --template nextjs-app`. This scaffolds the full MissionQueue directory structure and copies the specified template's `queue.yaml` instead of the default blank starter queue.

### What is `mq export` used for?
`mq export` generates a portable snapshot of your current queue state. It supports human-readable text (default), `--json` for CI/CD pipelines and scripting, and `--markdown` for shareable status reports. You can write the output to a file using `--output <path>`. The export is read-only and never modifies your queue files.

### How do I validate all template packs?
Run `npm run validate:templates` or `npm run validate` (which includes template validation). This checks that every template in the `templates/` directory has a `README.md`, a schema-valid `queue.yaml`, and no private references.
