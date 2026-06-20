import {
  loadQueue,
  validateQueue,
  getEffectiveMode,
  getNextRunnableTask
} from './lib/queue-utils.mjs';

function listTasks() {
  const isJson = process.argv.includes('--json');

  let queueData;
  try {
    queueData = loadQueue();
  } catch (err) {
    if (isJson) {
      console.log(JSON.stringify({ error: err.message }));
    } else {
      console.error(`❌ Error loading queue: ${err.message}`);
    }
    process.exit(1);
  }

  const errors = validateQueue(queueData);
  if (errors.length > 0) {
    if (isJson) {
      console.log(JSON.stringify({ errors }));
    } else {
      console.error('❌ Queue schema validation failed:');
      errors.forEach(err => console.error(`  - ${err}`));
    }
    process.exit(1);
  }

  const tasks = queueData.tasks || [];
  const completedIds = new Set(
    tasks.filter(t => t.status === 'completed').map(t => String(t.id))
  );

  let completedCount = 0;
  let failedCount = 0;
  let skippedCount = 0;
  let blockedCount = 0;
  let pendingCount = 0;

  tasks.forEach(task => {
    const status = task.status;
    if (status === 'completed') {
      completedCount++;
    } else if (status === 'failed') {
      failedCount++;
    } else if (status === 'skipped') {
      skippedCount++;
    } else {
      const hasIncompleteDeps = (task.depends_on || []).some(depId => !completedIds.has(String(depId)));
      if (status === 'blocked' || hasIncompleteDeps) {
        blockedCount++;
      } else {
        pendingCount++;
      }
    }
  });

  const totalCount = tasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const nextTask = getNextRunnableTask(queueData);
  const nextTaskText = nextTask ? `${nextTask.id} ("${nextTask.title}")` : 'None';

  if (isJson) {
    const output = {
      active_mode: queueData.active_mode,
      current_index: queueData.current_index,
      progress_percent: progressPercent,
      next_runnable_task: nextTask ? { id: nextTask.id, title: nextTask.title } : null,
      summary: {
        total: totalCount,
        completed: completedCount,
        failed: failedCount,
        pending: pendingCount,
        blocked: blockedCount,
        skipped: skippedCount
      },
      tasks: tasks.map(task => {
        const effectiveMode = getEffectiveMode(task, queueData.active_mode);
        const incompleteDeps = (task.depends_on || []).filter(depId => !completedIds.has(String(depId)));
        const isBlocked = task.status === 'blocked' || (task.status === 'pending' && incompleteDeps.length > 0);
        return {
          id: task.id,
          title: task.title,
          type: task.type,
          priority: task.priority,
          status: task.status,
          mode_override: task.mode_override,
          depends_on: task.depends_on,
          effective_mode: effectiveMode,
          is_blocked: isBlocked,
          blocked_by: incompleteDeps
        };
      })
    };
    console.log(JSON.stringify(output, null, 2));
    return;
  }

  console.log('================================================================================');
  console.log('📋 MISSIONQUEUE TASK CHECKLIST');
  console.log('================================================================================');
  console.log(`Active Mode:          ${queueData.active_mode}`);
  console.log(`Current Index:        ${queueData.current_index}`);
  console.log(`Next Runnable Task:   ${nextTaskText}`);
  console.log(`Progress:             ${progressPercent}% (${completedCount}/${totalCount} Tasks Completed)`);
  console.log('Summary:');
  console.log(`  Total Tasks:        ${totalCount}`);
  console.log(`  Completed:          ${completedCount}`);
  console.log(`  Failed:             ${failedCount}`);
  console.log(`  Pending:            ${pendingCount}`);
  console.log(`  Blocked:            ${blockedCount}`);
  if (skippedCount > 0) {
    console.log(`  Skipped:            ${skippedCount}`);
  }
  console.log('--------------------------------------------------------------------------------');

  if (tasks.length === 0) {
    console.log('No tasks found in the active queue.');
  } else {
    tasks.forEach(task => {
      const effectiveMode = getEffectiveMode(task, queueData.active_mode);
      const incompleteDeps = (task.depends_on || []).filter(depId => !completedIds.has(String(depId)));
      const isBlocked = task.status === 'blocked' || (task.status === 'pending' && incompleteDeps.length > 0);
      const blockedText = isBlocked ? ` 🛑 [Blocked by: ${incompleteDeps.join(', ')}]` : '';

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
