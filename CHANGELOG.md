# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] - Unreleased

### Added
- Project template packs for common web app workflows.
- `queue:templates` command.
- `queue:use-template` command.
- `queue:export` command.
- Template validation script.
- Template documentation.

### Improved
- `queue:init` can initialize from a selected template.
- Central CLI help includes template and export commands.
- Validation now covers project templates.
- Beginner onboarding for real project use.

## [1.2.0] - 2026-06-20

### Added
- Central `missionqueue` CLI entrypoint.
- `--json` output mode for automation-friendly commands.
- Stronger dependency validation including circular dependency detection.
- Lightweight Git diff summary capture on task completion.
- Self-test script for validation logic.
- CLI documentation.

### Improved
- Queue summary output.
- `queue:add` options.
- CI validation coverage.

## [1.1.0] - 2026-06-20

### Added
- `queue:init`
- `queue:add`
- `queue:list`
- `queue:doctor`
- `queue:history`

### Improved
- Beginner onboarding flow
- Queue visibility
- Queue health diagnostics
- Task history inspection

## [1.0.0] - 2026-06-20

### Added

* Dual-mode Mission Queue system supporting Autopilot and Governed modes.
* Governed Mode for step-by-step confirmation and safety-gating before writing code.
* Autopilot Mode for automated code edits with built-in safety halts on high-risk actions.
* Queue validation scripts for verifying queue configurations against the schema.
* YAML validation scripts to verify all configuration files are syntactically correct.
* Example queue validation script to verify example configurations against schema standards.
* Queue state CLI scripts (`queue:next`, `queue:complete`, `queue:fail`, `queue:reset`).
* Antigravity-style agent workflow steps and contracts.
* Prompt library templates (`governed-task-runner`, `autopilot-task-runner`, `queue-maintainer`, `repository-inspector`, `validation-fixer`).
* Open-source governance files (`LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `.gitignore`).
* Starter queue templates (SaaS MVP, bug fix, UI redesign, API integration, database change, test hardening, refactoring, documentation).
* Example queues (bug-fix, documentation, and Next.js SaaS setups).
