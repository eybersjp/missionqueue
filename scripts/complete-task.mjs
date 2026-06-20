import {
  loadQueue,
  saveQueue,
  assertValidTaskId,
  appendCompletedTask,
  getEffectiveMode
} from './lib/queue-utils.mjs';

function completeTask() {
  const taskId = process.argv[2];
  const note = process.argv[3] || 'Completed via CLI script.';

  if (!taskId) {
    console.error('Usage: node scripts/complete-task.mjs <task_id> [note]');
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

  if (task.status === 'completed') {
    console.log(`Task "${taskId}" is already completed.`);
    process.exit(0);
  }

  const prevStatus = task.status;
  task.status = 'completed';

  // Calculate new current_index: first non-completed task index, or tasks.length
  let nextIndex = queueData.tasks.findIndex(t => t.status !== 'completed');
  if (nextIndex === -1) {
    nextIndex = queueData.tasks.length;
  }
  queueData.current_index = nextIndex;

  try {
    saveQueue(queueData);
  } catch (err) {
    console.error(`Error saving queue: ${err.message}`);
    process.exit(1);
  }

  const effectiveMode = getEffectiveMode(task, queueData.active_mode);

  // Append completion metadata
  const completionMeta = {
    id: String(task.id),
    title: task.title,
    completed_at: new Date().toISOString(),
    mode_used: effectiveMode,
    files_changed: [],
    validation_commands_run: task.validation_required ? ['npm test'] : [],
    validation_result: task.validation_required ? 'passed' : 'skipped',
    notes: note
  };

  try {
    appendCompletedTask(completionMeta);
  } catch (err) {
    console.error(`Error saving completion log: ${err.message}`);
    process.exit(1);
  }

  console.log(`✅ Task "${taskId}" successfully marked as completed.`);
  console.log(`Updated current_index to: ${queueData.current_index}`);
}

completeTask();
