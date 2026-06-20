# MissionQueue Agent Context

This document explains how AI coding agents combine system prompts, coding styles, workflows, and scripts to process the queue successfully.

---

## Agent Framework Structure

To execute development tasks, the agent combines these components:

```text
       [ .context/system_prompt.md ]
                     │
         (Guides Agent Identity)
                     │
                     ▼
       [ .context/coding_style.md ] ───► (Guides Code Quality)
                     │
                     ▼
        [ .agent/workflows/*.md ] ───► (Guides Action Steps)
                     │
                     ▼
        [ .agent/queue/queue.yaml ] ───► (Identifies Active Task)
                     │
                     ▼
          [ scripts/ commands ] ───► (Updates Task State)
```

1. **Agent Identity (`.context/system_prompt.md`):** Establishes who you are, the web-app boundaries, safety stops, and mode definitions.
2. **Coding Standards (`.context/coding_style.md`):** Establishes the expected code formatting, type safety, API patterns, and database security guidelines.
3. **Execution Steps (`.agent/workflows/*`):** Guides your step-by-step execution for Governed (`missionqueue-governed.md`) and Autopilot (`missionqueue-autopilot.md`) tasks.
4. **Task Definition (`.agent/queue/queue.yaml`):** The data-source containing task specifications, priority, depends_on relationships, validation requirements, and prompts.
5. **State Updates (`scripts/`):** Command executions you run (`npm run queue:complete` / `npm run queue:fail`) to update metadata log files.

---

## Instructions for the AI Agent
1. **Always read the context first:** Prior to starting work, inspect the files in `.context/` and `.agent/workflows/`.
2. **Sync before coding:** Run `npm run queue:next` to get the next pending task. Follow the workflow matching the task's effective mode.
3. **Run tests before completing:** Run compile and validation scripts. Do not commit or mark tasks complete if any verification check fails.
4. **Maintain log hygiene:** Write clear, concise summary notes when marking a task complete or failed.
