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

## 📅 Version 1.1 (Current Release - CLI Usability Upgrade)
- **Queue Initialization:** Scaffolding command (`npm run queue:init`) to set up folder structures.
- **Dynamic Task Addition:** CLI task appender (`npm run queue:add`) with argument validation.
- **Queue Visibility:** Orderly list viewer (`npm run queue:list`) with status and blockers.
- **Health Diagnostics:** Thorough doctor checks (`npm run queue:doctor`) for repository hygiene.
- **Task History Logs:** History viewer (`npm run queue:history`) for completed and failed logs.
- **Continuous Integration (CI):** Fully functional GitHub Actions validation pipeline.

---

## 📅 Version 1.2 (Current Release - Interactive CLI & Stronger Validation)
- **Interactive CLI Wrapper:** Central `missionqueue` CLI entrypoint supporting standard routing.
- **Stronger Validation checks:** Depth-first cycle detection, self-dependencies, duplicate dependencies, and index bounds checks.
- **Git Diff summary logging:** Lightweight changed files and diff count tracking on task completion.
- **Self-Test diagnostic suite:** Non-mutating unit tests for active validators and arg parsing.
- **Machine-readable output:** Pure JSON output modes (`--json`) for automation.

---

## 📅 Version 1.3 (Current Release - Template Packs & Real-Project Integrations)
- **Project Template Packs:** Native templates for Next.js, Vite/React, Express, Fullstack SaaS, and Docs sites.
- **Queue Initialization Overrides:** Enhanced `queue:init --template <name>` configurations.
- **Safe Template Application:** The `queue:use-template` command with strict overwrite safeguards.
- **Queue State Export:** The `queue:export` command extracting checklists as text, JSON, or Markdown.
- **Template Audit Validation:** Automated checking of templates for circular references, dependencies, and private strings.

---

## 📅 Version 1.4 (API Integrations & Dashboard Prep)
- **API integrations:** Local JSON REST endpoints for remote task inspection and pipeline integration.
- **Deeper IDE Integrations:** Plugins and helpers for common editor environments.

---

## 📅 Version 2.0 (Platform & Dashboard)
- **Plugin Architecture:** Support custom validation plugins for various development setups.
- **Multi-Agent Orchestration:** Run parallel agents on separate task threads.
- **Web Dashboard:** A local browser dashboard to view, re-arrange, and edit queue tasks visually.
- **Queue Analytics:** Performance tracking of task speed, failure rates, and agent metrics.
- **Cross-Repository Workflows:** Orchestrate tasks across multiple repositories.
