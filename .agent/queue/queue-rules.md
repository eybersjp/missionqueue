# Mission Queue Safety Rules

This document outlines safety, security, and validation rules that agents must strictly follow when executing tasks.

---

## 1. Global Safety Rules
- **No Outside Changes:** Under no circumstances should any modifications be made to files outside the repository root.
- **Preserve Existing Architecture:** Avoid rewriting existing file patterns, routing systems, or framework configurations. Follow existing repository structures.
- **Never Suppress Errors:** Failures, type mismatch warnings, and lint errors must be surfaced to the user. Do not suppress compiler or test warnings.
- **Incremental Commits:** Users are highly encouraged to commit their changes before running the queue to make recovery straightforward.

---

## 2. Autopilot Mode Rules
Autopilot Mode allows the agent to execute code-generation tasks sequentially without prompting for confirmation on every change. However, it must adhere to these safety policies:
- **Automatic Operations:** Creating files, updating existing files, performing refactors in small scopes, and adding tests are fully automated.
- **Hard Halts:** The agent MUST stop and ask for human approval before:
  - Deleting files or modules.
  - Adding new third-party dependencies.
  - Running database migrations or schema alterations.
  - Modifying authentication or authorization code.
  - Modifying payment/billing logic.
  - Deploying code to any environment (staging, production).

---

## 3. Governed Mode Rules
Governed Mode mandates human confirmation before any code-generation or execution step.
- **Analysis First:** The agent must inspect the repository and identify files to be changed before requesting permission.
- **Proposals:** The agent must state its assumptions, detail the proposed changes, and list potential risks.
- **Explicit Approval Gates:** The agent must await the user's explicit confirmation before:
  - Creating or writing any code.
  - Adding or changing any dependency.
  - Deleting any file or folder.
  - Changing authentication, authorization, or security configurations.
  - running database migrations.

---

## 4. Destructive Action Rules
- **No File Deletion:** The agent must never delete or overwrite critical config files (`package.json`, `.gitignore`, `tsconfig.json`) without explicit approval.
- **Database Safety:** Destructive database migrations (e.g. `DROP TABLE`, `DROP COLUMN`) are strictly forbidden under Autopilot Mode. They must always require Governed review.

---

## 5. Security Rules
- **Protect Secrets:** Never print, log, or store API keys, database credentials, passwords, or token keys.
- **No `.env` Overwrites:** The agent must never modify or overwrite `.env` files. If new configuration keys are added, document them in `.env.example` using placeholders.
- **No Hardcoded Credentials:** Never hardcode passwords or mock credentials into tests or source code.

---

## 6. Validation Rules
- **Build Checks:** All queue tasks must verify that the codebase compiles/builds successfully.
- **Test Integrity:** The agent must never delete or disable tests to get a failing build to pass validation. If a test fails, the agent must fix the underlying implementation code rather than the test itself (unless the test itself is incorrect).

---

## 7. Dependency Rules
- **No Blind Installs:** Before running `npm install` or equivalent, check the library name for security and verify that it is correct.
- **Lockfile Adherence:** Always run package manager commands using the detected manager corresponding to the repository lockfile.

---

## 8. Beginner-Safe Usage Rules
- **Backup Recommendations:** For beginners, always recommend creating a backup branch or Git commit before starting the queue runner.
- **Checklist Approvals:** Encourage the user to read through the proposed changes during Governed Mode approvals to understand the modifications.
