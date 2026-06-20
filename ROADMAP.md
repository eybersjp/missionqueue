# Project Roadmap

This document outlines the planned improvements and future version goals for the MissionQueue framework.

---

## 📅 Version 1.0 (Current Release)
- **Active Queue Configuration:** YAML task definitions with statuses, types, priorities, and dependency structures.
- **Validation Suite:** Scripts for syntax verification (`npm run validate:yaml`), active queue checking (`npm run validate:queue`), and example compliance audits (`npm run validate:examples`).
- **State Management CLI:** Scripts to progress, fail, and reset queue tasks.
- **Prompt Library:** Pre-authored agent prompts for governed running, autopilot running, maintaining, and repairing.
- **Governance & Core Docs:** Essential open-source contribution guidelines, security rules, and user guides.

---

## 📅 Version 1.1 (Next Release)
- **Continuous Integration (CI):** Launch GitHub Actions checks on every commit.
- **Stronger Schema Audits:** Add automated checks for cyclic dependencies and invalid status structures.
- **Task History Logs:** Extend completed task logging to include more descriptive code delta logs.
- **Example project integrations:** Provide starter project files for Vite, Next.js, and Express.

---

## 📅 Version 1.2 (CLI Improvements)
- **Interactive CLI:** A CLI tool (`npx missionqueue`) to initialize queues directly.
- **Initialization Command:** `missionqueue init` to scaffold the `.agent/` folder structure.
- **Improved Log Formatting:** Colorized terminal logs and detailed progress bars.
- **Richer Task Summaries:** Automatically parse file deltas using git diff.

---

## 📅 Version 2.0 (Platform & Dashboard)
- **Plugin Architecture:** Support custom validation plugins for various development setups.
- **Multi-Agent Orchestration:** Run parallel agents on separate task threads.
- **Web Dashboard:** A local browser dashboard to view, re-arrange, and edit queue tasks visually.
- **Queue Analytics:** Performance tracking of task speed, failure rates, and agent metrics.
- **Cross-Repository Workflows:** Orchestrate tasks across multiple repositories.
