import {
  loadQueue,
  validateQueue,
  getEffectiveMode
} from './lib/queue-utils.mjs';

function listTasks() {
  let queueData;
  try {
    queueData = loadQueue();
  } catch (err) {
    console.error(`❌ Error loading queue: ${err.message}`);
    process.exit(1);
  }

  const errors = validateQueue(queueData);
  if (errors.length > 0) {
    console.error('❌ Queue schema validation failed:');
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  const tasks = queueData.tasks || [];
  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const totalCount = tasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Create a set of completed task IDs for dependency checking
  const completedIds = new Set(
    tasks.filter(t => t.status === 'completed').map(t => String(t.id))
  );

  console.log('================================================================================');
  console.log('📋 MISSIONQUEUE TASK CHECKLIST');
  console.log('================================================================================');
  console.log(`Active Mode:   ${queueData.active_mode}`);
  console.log(`Current Index: ${queueData.current_index}`);
  console.log(`Progress:      ${progressPercent}% (${completedCount}/${totalCount} Tasks Completed)`);
  console.log('--------------------------------------------------------------------------------');

  if (tasks.length === 0) {
    console.log('No tasks found in the active queue.');
  } else {
    tasks.forEach(task => {
      const effectiveMode = getEffectiveMode(task, queueData.active_mode);
      
      // Determine if task is blocked and by which IDs
      const incompleteDeps = (task.depends_on || []).filter(depId => !completedIds.has(String(depId)));
      const isBlocked = task.status === 'pending' && incompleteDeps.length > 0;
      const blockedText = isBlocked ? ` 🛑 [Blocked by: ${incompleteDeps.join(', ')}]` : '';

      // Format status indicator
      let statusIndicator = `[${task.status}]`;
      if (task.status === 'completed') {
        statusIndicator = '[✓ completed]';
      } else if (task.status === 'failed') {
        statusIndicator = '[✗ failed]';
      } else if (task.status === 'awaiting_confirmation') {
        statusIndicator = '[? confirmation]';
      }

      console.log(
        `  ${statusIndicator.padEnd(16)} ID: ${String(task.id).padEnd(4)} Title: "${task.title}" (${task.type} | ${task.priority} | ${effectiveMode})${blockedText}`
      );
    });
  }
  console.log('================================================================================');
}

listTasks();
