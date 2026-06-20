import { loadQueue, validateQueue, getEffectiveMode, getNextRunnableTask } from './lib/queue-utils.mjs';

function runNextTask() {
  let queueData;
  try {
    queueData = loadQueue();
  } catch (err) {
    console.error(`Error loading queue: ${err.message}`);
    process.exit(1);
  }

  const errors = validateQueue(queueData);
  if (errors.length > 0) {
    console.error('❌ Queue is invalid:');
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  const task = getNextRunnableTask(queueData);
  if (!task) {
    console.log('No pending runnable tasks found. The queue is fully completed or blocked.');
    process.exit(1);
  }

  const effectiveMode = getEffectiveMode(task, queueData.active_mode);
  const confirmationReq = task.human_confirmation_required || effectiveMode === 'governed';

  console.log('================================================================================');
  console.log(`🚀 NEXT RUNNABLE TASK`);
  console.log('================================================================================');
  console.log(`Task ID:               ${task.id}`);
  console.log(`Title:                 ${task.title}`);
  console.log(`Type:                  ${task.type}`);
  console.log(`Priority:              ${task.priority}`);
  console.log(`Active Mode:           ${effectiveMode}`);
  console.log(`Human Confirmation Required: ${confirmationReq ? 'Yes (Forced Halting)' : 'No (Automated)'}`);
  console.log('--------------------------------------------------------------------------------');
  console.log('Prompt:');
  console.log(task.prompt.trim());
  console.log('================================================================================');
}

runNextTask();
