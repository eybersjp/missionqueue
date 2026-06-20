# Prompt: Queue Maintainer

Copy and paste the text below into your AI coding assistant prompt input to audit and maintain your queue health:

```text
Please audit the status and health of the MissionQueue.

Follow these instructions exactly:
1. Run "npm run validate" to verify the active queue syntax, schema compliance, and template examples are structurally correct.
2. Read the tasks list in .agent/queue/queue.yaml:
   - Check if any task status is set to an invalid string.
   - Verify that all depends_on lists only reference valid, existing task IDs.
   - Check for circular dependencies (e.g. Task A depends on Task B, and Task B depends on Task A).
   - Check if the current_index matches the index of the first pending task.
3. Review the logs in .agent/queue/completed.yaml and .agent/queue/failed.yaml:
   - Compare completed task logs against the queue list.
   - Identify any failed tasks that need recovery recommendations.
4. Report your findings clearly:
   - Schema validation status.
   - Integrity of dependency connections.
   - Summary of completed tasks and failed log metrics.
   - Specific recommendations to clean up, archive logs, or fix task states.
```
