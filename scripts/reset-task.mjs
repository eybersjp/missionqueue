import fs from 'fs';
import {
  loadQueue,
  saveQueue,
  assertValidTaskId,
  loadYamlFile,
  COMPLETED_PATH,
  FAILED_PATH
} from './lib/queue-utils.mjs';

function resetTask() {
  const taskId = process.argv[2];

  if (!taskId) {
    console.error('Usage: node scripts/reset-task.mjs <task_id>');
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

  task.status = 'pending';

  // Find index of this task in tasks array
  const taskIndex = queueData.tasks.findIndex(t => String(t.id) === String(taskId));
  if (taskIndex !== -1 && taskIndex < queueData.current_index) {
    queueData.current_index = taskIndex;
  }

  try {
    saveQueue(queueData);
  } catch (err) {
    console.error(`Error saving queue: ${err.message}`);
    process.exit(1);
  }

  console.log(`🔄 Task "${taskId}" status successfully reset to "pending".`);

  // Warning checks for previous log entries
  let inCompletedLog = false;
  if (fs.existsSync(COMPLETED_PATH)) {
    try {
      const compLog = loadYamlFile(COMPLETED_PATH);
      if (compLog && Array.isArray(compLog.completed_tasks)) {
        inCompletedLog = compLog.completed_tasks.some(t => String(t.id) === String(taskId));
      }
    } catch (e) {
      // Ignore reading errors
    }
  }

  let inFailedLog = false;
  if (fs.existsSync(FAILED_PATH)) {
    try {
      const failLog = loadYamlFile(FAILED_PATH);
      if (failLog && Array.isArray(failLog.failed_tasks)) {
        inFailedLog = failLog.failed_tasks.some(t => String(t.id) === String(taskId));
      }
    } catch (e) {
      // Ignore reading errors
    }
  }

  if (inCompletedLog) {
    console.warn(`⚠️  WARNING: Task "${taskId}" was previously logged in completed.yaml. The log entry was NOT automatically removed.`);
  }
  if (inFailedLog) {
    console.warn(`⚠️  WARNING: Task "${taskId}" was previously logged in failed.yaml. The log entry was NOT automatically removed.`);
  }
}

resetTask();
