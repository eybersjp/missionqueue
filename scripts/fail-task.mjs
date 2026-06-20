import {
  loadQueue,
  saveQueue,
  assertValidTaskId,
  appendFailedTask,
  getEffectiveMode
} from './lib/queue-utils.mjs';

function failTask() {
  const taskId = process.argv[2];
  const reason = process.argv[3] || 'Task failed during execution.';

  if (!taskId) {
    console.error('Usage: node scripts/fail-task.mjs <task_id> [failure_reason]');
    process.exit(1);
  }

  let queueData;
  try {
    queueData = loadQueue();
  } catch (err) {
    console.error(`Error loading queue: ${err.message}`);
    process.exit(1);
  }

  let task;
  try {
    task = assertValidTaskId(queueData, taskId);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  task.status = 'failed';

  try {
    saveQueue(queueData);
  } catch (err) {
    console.error(`Error saving queue: ${err.message}`);
    process.exit(1);
  }

  const effectiveMode = getEffectiveMode(task, queueData.active_mode);

  // Append failure metadata
  const failureMeta = {
    id: String(task.id),
    title: task.title,
    failed_at: new Date().toISOString(),
    mode_used: effectiveMode,
    failure_reason: reason,
    files_changed: [],
    validation_commands_run: task.validation_required ? ['npm test'] : [],
    recovery_recommendation: 'Verify script outputs, correct syntax errors, and reset the task to pending.'
  };

  try {
    appendFailedTask(failureMeta);
  } catch (err) {
    console.error(`Error saving failure log: ${err.message}`);
    process.exit(1);
  }

  console.log(`❌ Task "${taskId}" successfully marked as failed.`);
}

failTask();
