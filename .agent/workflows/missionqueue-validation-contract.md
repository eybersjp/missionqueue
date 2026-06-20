# MissionQueue Validation Contract Specification

This document defines expectations and rules for executing validation commands during task execution.

---

## Validation Requirements

### 1. Structure Verification
Before executing code, the active queue must be structurally sound and parse successfully:
- **YAML Check:** Verify syntax of all configuration files.
- **Schema Check:** Ensure `queue.yaml` conforms to the JSON Schema.
- **Command:** `npm run validate` (executes syntax checks, schema checks, and example checks).

### 2. Project-Specific Verification
The agent must execute project-specific checks as part of validation:
- If a linter is configured, run the lint check (`npm run lint`).
- If a compiler/type-checker is configured, run type checks (`npm run typecheck` or `tsc`).
- If a test runner is configured, run unit/integration tests (`npm test` or `pytest`).
- If a build script is configured, confirm that the project compiles (`npm run build`).

---

## Strict Rules for Validation

### 1. Never Claim Success Without Verification
The agent must **never** mark a task completed or claim validation passed without actually executing the validation commands. Stating that verification passes without running checks is a safety violation.

### 2. Never Delete or Bypass Failing Tests
If validation fails:
- The agent must **not** delete, disable, or comment out failing tests to bypass checks.
- The agent must correct the underlying source code implementation rather than altering tests (unless the test itself is identified as incorrect).
- If validation cannot pass, mark the task failed using `npm run queue:fail` and stop.
