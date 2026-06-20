# Security Policy

Security is a core priority of the MissionQueue framework. This document outlines rules for reporting vulnerabilities, handling credentials, managing dependencies, and running Autopilot Mode safely.

---

## 1. Reporting a Vulnerability
Do not open public GitHub issues for security vulnerabilities. Instead, please report potential security issues by contacting the project maintainers via email. We will investigate and respond to all reports within 48 hours.

---

## 2. What Counts as a Security Issue?
- **Secret Exposures:** Scenarios where the validation script or queue runner could print, leak, or log environment variables, passwords, or OAuth tokens into log files.
- **Path Traversal:** Faults enabling the agent to read or write files outside the workspace repository root.
- **Command Injection:** Security vulnerabilities in scripts allowing raw command execution from unverified YAML prompts.

---

## 3. Secret Handling Rules
- **Never Commit Secrets:** Do not commit `.env` or other files containing real production keys, passwords, or credentials.
- **Use `.env.example`:** Provide only placeholder names in `.env.example` (e.g. `API_TOKEN=your_token_here`).
- **Ignore Local Environments:** Ensure `.gitignore` is properly configured to exclude all `.env` and `.env.*` files.

---

## 4. Safe Use of Autopilot Mode
Autopilot Mode executes tasks without asking for confirmation before making code edits. To minimize risk:
- **Always Check Git Status:** Ensure you are working in a clean repository branch. Run `git diff` before starting the runner.
- **Never Run on Production:** Do not execute the queue runner in Autopilot Mode directly on a production branch or deployment container.
- **Enforce Safety Blocks:** The queue runner must automatically halt if a task tries to delete files, modify database schemas, install untrusted dependencies, or modify authorization filters.

---

## 5. Dependency Risk Expectations
- **Lockfile Check:** Verify package names in `package.json` to prevent typo-squatting or dependency confusion attacks.
- **Validation Gates:** Enforce linting, type-checking, and unit-testing steps after modifying any dependency.
- **Audit Reports:** Run `npm audit` or equivalent lockfile scanners regularly to find vulnerability warnings.
