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
If queue validation fails (e.g. schema invalid, syntax error, or cyclic dependency), the runner scripts will output descriptive errors. You can use the repair prompt (`prompts/validation-fixer.md`) to guide the AI agent in resolving the validation errors.

### Can I edit queue.yaml manually?
Yes. `queue.yaml` is a plain text YAML file. Developers can add, remove, or modify tasks and priorities directly using any text editor. After editing manually, run `npm run validate` to verify the configuration syntax is still valid.

### Should I commit before Autopilot Mode?
Yes, absolutely. You should always create a clean Git commit before letting an agent run in Autopilot Mode. This ensures that you can easily discard changes (`git reset --hard`) if the agent makes undesirable modifications.
