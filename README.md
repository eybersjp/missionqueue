# MissionQueue

Dual-mode AI development queue framework for governed and automatic web application workflows.

[![CI Status](https://github.com/eybersjp/missionqueue/actions/workflows/ci.yml/badge.svg)](https://github.com/eybersjp/missionqueue/actions/workflows)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Mode Support](https://img.shields.io/badge/mode-governed%20%7C%20autopilot-purple.svg)](#execution-modes)

---

## What is MissionQueue?

**MissionQueue** is a lightweight, product-agnostic task queue and safety framework designed to guide AI coding assistants (and developers) through structured web application development workflows. 

By staging your development checklist in a schema-validated configuration file (`queue.yaml`), MissionQueue helps you avoid context fragmentation, prevent accidental codebase overrides, and ensure all changes are validated before completion.

---

## Who is it For?

- **Solo Builders & Founders:** Safely delegate routine development tasks to AI agents using a protective default execution mode.
- **Agencies & Teams:** Standardize prompt structures, validation rules, and git workflows across multiple repositories.
- **Beginner Developers:** Walk through step-by-step changes with AI-assisted explanations before any code modifications are applied.

---

## Why does it Exist?

AI coding assistants are extremely powerful but often lack context about architectural bounds, linting requirements, or safety boundaries. MissionQueue establishes a strict contract between the developer and the agent:
1. Tasks must be executed in a defined order based on their priorities and dependencies.
2. Code changes must be validated against linting, compiling, and testing suites before tasks are marked complete.
3. High-risk operations (such as file deletions or auth modifications) require explicit confirmation.

---

## Execution Modes

| Feature | Governed Mode (Default) | Autopilot Mode |
| :--- | :--- | :--- |
| **Routine Confirmation** | Enabled (asks before analyzing & writing code) | Disabled (runs through tasks automatically) |
| **Dependency Installation** | Halts for approval | Halts for approval |
| **Database Schema Changes** | Halts for approval | Halts for approval (non-destructive only) |
| **File Deletion** | Halts for approval | Halts for approval |
| **Step-by-Step Gates** | Waits for confirmation before the next task | None (runs until failure or completion) |

> [!IMPORTANT]
> **Governed Mode is active by default** to protect projects from unexpected modifications.

---

## Folder Structure (77 Files)

```text
./
├── .agent/
│   ├── queue/
│   │   ├── completed.yaml         # Completed task log
│   │   ├── failed.yaml            # Failed task log
│   │   ├── queue-rules.md         # Framework safety rules
│   │   ├── queue-runner.md        # Runner operations documentation
│   │   ├── queue.yaml             # Main active queue configuration
│   │   ├── modes/
│   │   │   ├── autopilot.md       # Autopilot Mode specification
│   │   │   └── governed.md        # Governed Mode specification
│   │   ├── schema/
│   │   │   └── queue.schema.json  # Machine-readable JSON validation schema
│   │   └── templates/
│   │       ├── api-integration.yaml
│   │       ├── bug-fix.yaml
│   │       ├── database-change.yaml
│   │       ├── documentation.yaml
│   │       ├── refactor.yaml
│   │       ├── saas-mvp.yaml
│   │       ├── test-hardening.yaml
│   │       └── ui-redesign.yaml
│   └── workflows/
│       ├── missionqueue-autopilot.md          # Autopilot Mode execution steps
│       ├── missionqueue-governed.md           # Governed Mode execution steps
│       ├── missionqueue-runner.md             # Common runner operational lifecycle
│       ├── missionqueue-task-contract.md      # Structuring tasks & writing prompts
│       └── missionqueue-validation-contract.md # Verification and test suite policies
├── .context/
│   ├── coding_style.md            # Coding conventions and style guide
│   ├── missionqueue_agent.md      # Agent workflow binding reference
│   └── system_prompt.md           # Default MissionQueue agent system prompt
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md          # Bug report template
│   │   ├── documentation.md       # Documentation improvement template
│   │   └── feature_request.md     # Feature request template
│   ├── workflows/
│   │   └── ci.yml                 # GitHub Actions CI workflow configuration
│   └── PULL_REQUEST_TEMPLATE.md   # Pull Request checklist template
├── docs/
│   ├── agent-contracts.md         # Framework contracts (task, validate, stops)
│   ├── agent-integration.md       # Coding agent coordination guide
│   ├── architecture.md            # System design and Mermaid architecture diagram
│   ├── autopilot-mode.md          # Guide to Autopilot Mode
│   ├── examples.md                # Example queue configurations
│   ├── faq.md                     # Frequently Asked Questions
│   ├── getting-started.md         # Setup and installation guide
│   ├── github-repo-setup.md       # Guide for setting up public GitHub repository
│   ├── governed-mode.md           # Guide to Governed Mode
│   ├── mission-queue.md           # Details on queue schema
│   ├── prompt-library.md          # Guide to copy-paste prompts
│   ├── troubleshooting.md         # Troubleshooting and recovery
│   └── workflow.md                # Task lifecycle and workflow
├── examples/
│   ├── agent-run-session.md       # Example: Step-by-step agent session log
│   ├── bug-fix-queue.yaml         # Example: Bug-fix workflow
│   ├── documentation-queue.yaml   # Example: Documentation workflow
│   └── nextjs-saas-queue.yaml     # Example: Next.js SaaS workflow
├── prompts/
│   ├── autopilot-task-runner.md   # Prompt: Running in Autopilot Mode
│   ├── governed-task-runner.md    # Prompt: Running in Governed Mode
│   ├── queue-maintainer.md        # Prompt: Auditing queue integrity
│   ├── repository-inspector.md    # Prompt: Onboarding and parsing repo structures
│   └── validation-fixer.md        # Prompt: Fixing validation checks safely
├── scripts/
│   ├── lib/
│   │   └── queue-utils.mjs        # Shared queue utility library
│   ├── add-task.mjs              # Script to dynamically add tasks to queue
│   ├── complete-task.mjs          # Script to complete tasks
│   ├── doctor.mjs                 # Script to diagnose repository setup
│   ├── fail-task.mjs              # Script to fail tasks
│   ├── history.mjs                # Script to view completion/failure history
│   ├── init-queue.mjs             # Script to initialize queue folders/configs
│   ├── list-tasks.mjs             # Script to list task checklist details
│   ├── next-task.mjs              # Script to check the next runnable task
│   ├── reset-task.mjs             # Script to reset tasks to pending
│   ├── validate-all-yaml.mjs      # Script to validate syntax of all YAML files
│   ├── validate-examples.mjs      # Script to validate examples structure
│   └── validate-queue.mjs         # Script to validate active queue configuration
├── .editorconfig                  # Formatting and code styling rules
├── .gitignore                     # Git ignore rules
├── .npmrc                         # npm package-lock and audit settings
├── CODE_OF_CONDUCT.md             # Contributor Covenant Code of Conduct
├── CONTRIBUTING.md                # Open-source contributing guidelines
├── LICENSE                        # MIT License
├── package-lock.json              # Committed npm lockfile
├── package.json                   # Project packages and execution scripts
└── SECURITY.md                    # Security policy guidelines
```

---

## Git Safety Checkpoint

> [!WARNING]
> Autopilot Mode modifies files automatically. Before initiating any agent task runs, create a Git checkpoint to allow easy recovery:
> ```bash
> git status
> git add .
> git commit -m "chore: checkpoint before mission queue run"
> ```
> Or create a backup branch:
> ```bash
> git checkout -b backup-before-mission-queue
> ```

---

## Installation & Quickstart

### 1. Installation
Clone the repository and install the required dependencies:
```bash
git clone https://github.com/eybersjp/missionqueue.git
cd missionqueue
npm install
```

### 2. First Queue Validation
Verify that the default queue config is structurally valid:
```bash
npm run validate
```

### 3. Check Next Task
See details of the first pending task:
```bash
npm run queue:next
```

### 4. Using the Central CLI
MissionQueue v1.2.0 features a central CLI helper script (`mq`):
```bash
# Get help
npm run mq -- help

# List checklist
npm run mq -- list

# Diagnostic health check
npm run mq -- doctor
```

---

## Running Your First Task

### First Governed Mode Run
1. Open the prompt file [prompts/governed-task-runner.md](prompts/governed-task-runner.md).
2. Copy the entire file content and paste it into your AI coding agent's chat interface.
3. The agent will read `queue.yaml`, propose an implementation plan, and wait for your confirmation before writing code.

### Optional Autopilot Mode Run
1. If you prefer automated execution for low-risk tasks (e.g. routine refactoring, documentation), open [prompts/autopilot-task-runner.md](prompts/autopilot-task-runner.md).
2. Ensure you have committed all active changes to Git.
3. Copy-paste the autopilot prompt into your agent's chat interface to let it implement changes automatically.

---

## Queue Management Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **Validate All** | `npm run validate` | Runs all YAML syntax, active queue, and examples schema validations. |
| **Validate Queue** | `npm run validate:queue` | Validates the active `.agent/queue/queue.yaml` file against the schema. |
| **Validate YAML** | `npm run validate:yaml` | Audits all YAML configuration files in the repository for syntax correctness. |
| **Validate Examples** | `npm run validate:examples` | Audits example queues in `examples/` for structure compliance. |
| **Next Task** | `npm run queue:next` | Displays details of the next pending task. |
| **Complete Task** | `npm run queue:complete -- <task_id> "<note>"` | Marks task `<task_id>` as complete with a completion note. |
| **Fail Task** | `npm run queue:fail -- <task_id> "<reason>"` | Marks task `<task_id>` as failed with a failure reason. |
| **Reset Task** | `npm run queue:reset -- <task_id>` | Resets a task's status back to `pending`. |
| **Initialize Queue** | `npm run queue:init` | Safely scaffolds queue folders and copies starter configs if missing. |
| **Add Task** | `npm run queue:add -- --title "<title>" --type "<type>" --priority "<priority>" --prompt "<prompt>"` | Appends a new task to the queue with dynamic argument validation. |
| **List Tasks** | `npm run queue:list` | Displays the active task checklist, progress metrics, and dependency blockers. |
| **Doctor Check** | `npm run queue:doctor` | Performs a comprehensive repository health check and private reference audit. |
| **View History** | `npm run queue:history` | Displays completed and failed task histories with timestamps and metadata. |

---

## References & Documentation

- **Guides & Specifications:**
  - [CLI Reference Manual](docs/cli.md)
  - [Project Workflow Templates](docs/templates.md)
  - [Real-Project Integrations](docs/integrations.md)
  - [Getting Started Guide](docs/getting-started.md)
  - [System Architecture](docs/architecture.md)
  - [Workflow Lifecycle](docs/workflow.md)
  - [Queue Specification](docs/mission-queue.md)
  - [Governed Mode](docs/governed-mode.md)
  - [Autopilot Mode](docs/autopilot-mode.md)
  - [Frequently Asked Questions (FAQ)](docs/faq.md)
  - [GitHub Setup Guide](docs/github-repo-setup.md)
- **Agent Integration Contracts:**
  - [Agent Integration Guide](docs/agent-integration.md)
  - [Agent Contracts](docs/agent-contracts.md)
  - [Prompt Library Guide](docs/prompt-library.md)
  - [Troubleshooting & Recovery](docs/troubleshooting.md)
- **Release History:**
  - [Changelog](CHANGELOG.md)
  - [Release Notes](RELEASE_NOTES.md)
  - [Project Roadmap](ROADMAP.md)

---

## Community & Governance

We welcome contributions to MissionQueue! Please review the guidelines below to get started:

- [Contributing Guidelines](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)
- [License (MIT)](LICENSE)
