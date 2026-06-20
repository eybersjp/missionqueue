# Prompt: Autopilot Task Runner

Copy and paste the text below into your AI coding assistant prompt input to execute the next task in Autopilot Mode:

```text
Please execute the next task in the development queue using the Autopilot Mode workflow.

Follow these instructions exactly:
1. Run "npm run validate" to verify the queue and files are clean.
2. Run "npm run queue:next" to identify the next task details.
3. Perform an Autopilot Safety Check. You must halt and request manual approval if the task requires:
   - Deleting files/folders
   - Database schema changes or migrations
   - Modifying authentication or authorization logic
   - Modifying production deployment scripts
   - Accessing or editing secrets or .env configurations
   - Modifying billing or payment integrations
   - Global code rewrites or large-scale refactors
   - Installing new package dependencies
   - Modifying files outside the workspace root
4. If the task is safe, implement the requested edits in the codebase.
5. Execute validation checks (type checks, linter, tests, or builds).
6. If validation passes, run:
   npm run queue:complete -- <TASK_ID> "Completed automatically via Autopilot Mode."
7. If validation fails, you are allowed ONE local, low-risk fix attempt. Re-run validation. If it still fails, run:
   npm run queue:fail -- <TASK_ID> "Failing validation logs summary"
   Halt execution and stop.
```
