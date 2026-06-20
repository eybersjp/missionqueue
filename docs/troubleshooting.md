# Troubleshooting Guide

This document contains solutions for common issues encountered while using the MissionQueue framework.

---

## 1. Issue: `queue.yaml` is Invalid
If `npm run mq -- validate` reports compilation or schema errors:
1. **Locate the error output:** Read the terminal log carefully. The validator script lists the specific task index or attribute that failed validation.
2. **Circular Dependency Tracebacks:** If a circular dependency is detected, look for the cycles path in the error output (e.g. `Circular dependency detected: 001 -> 002 -> 003 -> 001`).
3. **Verify YAML indentation:** Ensure you are using spaces (not tabs) for indenting properties in `queue.yaml`.
4. **Check field types:** Verify that properties like `validation_required` or `human_confirmation_required` are actual booleans (`true` or `false`), and that `depends_on` is formatted as an array list of string IDs.
5. **Compare against Schema:** Check your configuration against `.agent/queue/schema/queue.schema.json`.

---

## 2. Issue: Validation Fails during Task Execution
If the agent reports that a validation command (e.g. test runner or compiler check) failed:
1. **Read the logs:** Look at the failure summary appended to `.agent/queue/failed.yaml`.
2. **Fix local issues:** Resolve syntax errors, missing variables, or breaking changes in the source code files.
3. **Do not remove tests:** Never delete or disable verification tests to get a build to pass. Update the source logic instead.
4. **Reset task status:** Once resolved, run the reset command:
   ```bash
   npm run mq -- reset <task_id>
   ```
5. **Restart Runner:** Prompt the agent to resume execution.

---

## 3. Issue: Task Gets Stuck in `implementing` or `validating`
If the agent crashes, loses connection, or gets stuck:
1. **Inspect Git status:** Run `git status` in the terminal to see which files were modified.
2. **Restore states:** If files are corrupted, revert changes using `git restore <file-path>`.
3. **Reset Task:** Run the reset command to mark the task status back to `pending`:
   ```bash
   npm run mq -- reset <task_id>
   ```
4. **Re-run:** Trigger the queue again.

---

## 4. Resetting Previously Logged Tasks
If you run `npm run mq -- reset <task_id>` on a task that was previously completed or failed, you will see a warning:
```text
⚠️  WARNING: Task "001" was previously logged in completed.yaml. The log entry was NOT automatically removed.
```
This is expected behavior. The script preserves historical records. You can manually edit `.agent/queue/completed.yaml` or `.agent/queue/failed.yaml` if you want to clean up historical logs.

---

## 5. Running Diagnostics (System Doctor)
If you encounter unusual behavior, missing folders, or are setting up MissionQueue in a new repository, run the built-in system doctor:
```bash
npm run mq -- doctor
```
Or for automated tools:
```bash
npm run mq -- doctor --json
```
The doctor check runs a complete diagnostic check of your workspace:
- Verifies that all required folders (`.agent/queue`, `.agent/workflows`, `.context`, `prompts`, `scripts`) are present.
- Checks that your `package.json` contains all standard MissionQueue script commands and valid metadata.
- Validates the active `.agent/queue/queue.yaml` configuration syntax and schema.
- Scans your `.gitignore` to ensure dependencies and environment files are correctly ignored.
- Performs an audit scan of files for local absolute paths or private environment references.

If any check returns a `[FAIL]`, correct the reported failure (e.g. create missing folders or fix schema syntax errors) and run the doctor again until it outputs `MISSIONQUEUE SYSTEM IS HEALTHY AND READY`.

---

## 6. Issue: Template Overwrite Blocked

If `npm run mq -- use-template <name>` fails with an overwrite error:
```text
❌ Error: Active queue config already exists at .agent/queue/queue.yaml.
Use --force to overwrite. WARNING: This will discard your current queue tasks!
```

This is expected behavior. To apply the template safely:
1. **Backup your existing queue:** Either commit your current `queue.yaml` or copy it to a safe location before proceeding.
2. **Use `--force` to apply the template:** Run `npm run mq -- use-template <name> --force`.

> [!WARNING]
> The `--force` flag will discard all current task states in your queue. Completed and failed log files in `.agent/queue/completed.yaml` and `.agent/queue/failed.yaml` are **never overwritten**, regardless of the `--force` flag.

---

## 7. Issue: Template Not Found

If `npm run mq -- use-template <name>` reports that the template does not exist:
1. **Check available templates:** Run `npm run mq -- templates` to list all valid template names.
2. **Check spelling:** Template names are lowercase with dashes (e.g. `nextjs-app`, `vite-react-app`, `express-api`).
3. **Run template validation:** Run `npm run validate:templates` to confirm all templates pass compliance checks.
