# Getting Started with MissionQueue

Welcome to the MissionQueue framework! This guide will take you through the first-time setup, safety requirements, and your very first queue execution.

---

## Prerequisites
Before you start, make sure you have:
1. **Node.js** installed (Version 18 or higher is recommended).
2. **Git** configured on your local machine.

---

## Step 1: Initialize the Project Workspace

Navigate to your workspace directory. If you are starting fresh, initialize your project folder and Git:

### PowerShell (Windows)
```powershell
New-Item -ItemType Directory -Path .\antigravity-project
cd .\antigravity-project
git init
```

### Bash (macOS/Linux)
```bash
mkdir antigravity-project
cd antigravity-project
git init
```

Copy the `MissionQueue` directories (`.agent/`, `.context/`, `.github/`, `scripts/`, `examples/`, `docs/`, `prompts/`, `package.json`, `package-lock.json`, etc., totaling 77 files) into your project workspace.

### Alternative: Automated Initialization
If you are integrating MissionQueue into an existing project, install the package and run the built-in initializer script to safely scaffold the required folders and default configurations without overwriting any of your existing files. You can also specify a project-specific workflow template during initialization:
```bash
# Initialize with a Next.js template (Recommended for Next.js apps)
npm run mq -- init --template nextjs-app

# Or initialize with the default starter config
npm run mq -- init
```

---

## Step 2: Install Package Dependencies
To install the required YAML parser library, run the command below. Note that `package-lock.json` is committed in this repository to guarantee reproducible installs of the correct package versions across all environments:

### PowerShell (Windows)
```powershell
npm install
```

### Bash (macOS/Linux)
```bash
npm install
```

---

## Step 3: Establish a Git Safety Checkpoint (Beginner Path)

> [!IMPORTANT]
> Running code-generation agents can result in unexpected file modifications. Always save your progress before starting, especially if you plan to try Autopilot Mode.

Before running the runner, create a Git checkpoint:
```bash
git status
git add .
git commit -m "chore: checkpoint before mission queue run"
```

Or create a backup branch:
```bash
git checkout -b backup-before-mission-queue
```

---

## Step 4: First Queue Validation
Verify that your queue configuration is correctly formatted using the validation script:

### PowerShell or Bash
```bash
npm run validate
```

Expected Output:
```text
✅ All YAML files successfully passed syntax validation.
✅ Queue Validation Succeeded: Configuration is correct and valid.
✅ All example files successfully passed structure validation.
```

---

## Step 5: Check the Next Task
To find out what task is next in the active queue:

### PowerShell or Bash
```bash
# Using the central CLI helper (Recommended)
npm run mq -- next

# Or using the individual npm script
npm run queue:next
```

This will print the next runnable task ID, title, priority, mode, and prompt details.

---

## Step 6: First Governed Run
By default, the queue begins in **Governed Mode**. Copy the prompt template in [prompts/governed-task-runner.md](../prompts/governed-task-runner.md) and send it to your AI coding assistant:

The assistant will read the active task, analyze the repository, present an **Implementation Proposal**, and halt. Reply with **Approve** to authorize the agent to write the code.

Once the changes are implemented and validation tests pass, mark the task completed:
```bash
npm run queue:complete -- 001 "Completed initial repository inspection."
```

---

## Step 7: Optional Autopilot Run
To run a task automatically without approval gates (e.g. documentation or styles), change the task `mode_override` to `autopilot` in `queue.yaml` and copy the prompt in [prompts/autopilot-task-runner.md](../prompts/autopilot-task-runner.md) to your assistant.

Ensure you have created a Git checkpoint (Step 3) before running. On completion, mark it complete:
```bash
npm run queue:complete -- 002 "Completed automatically."
```

---

## Release Documentation & Guides

For more details on the release setup, roadmap, and architecture:
- [CLI Reference Manual](cli.md)
- [Project Workflow Templates](templates.md)
- [Real-Project Integrations](integrations.md)
- [Changelog](../CHANGELOG.md)
- [Release Notes](../RELEASE_NOTES.md)
- [Project Roadmap](../ROADMAP.md)
- [System Architecture](architecture.md)
- [Frequently Asked Questions (FAQ)](faq.md)
- [GitHub Repository Setup Guide](github-repo-setup.md)
