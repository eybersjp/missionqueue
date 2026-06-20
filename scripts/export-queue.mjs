import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadQueue, validateQueue, getEffectiveMode, getNextRunnableTask } from './lib/queue-utils.mjs';

function parseArgs(args) {
  const parsed = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2);
      const val = args[i + 1];
      if (val && !val.startsWith('--')) {
        parsed[key] = val;
        i++;
      } else {
        parsed[key] = true;
      }
    }
  }
  return parsed;
}

function exportQueue() {
  const rawArgs = process.argv.slice(2);
  const options = parseArgs(rawArgs);

  const isJson = options.json === true;
  const isMarkdown = options.markdown === true;
  const outputPath = options.output;

  let queueData;
  try {
    queueData = loadQueue();
  } catch (err) {
    const errorMsg = `Error loading queue: ${err.message}`;
    if (isJson) {
      console.log(JSON.stringify({ error: errorMsg }));
    } else {
      console.error(`❌ ${errorMsg}`);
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

  let outputString = '';

  if (isJson) {
    const outputObject = {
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
    outputString = JSON.stringify(outputObject, null, 2);
  } else if (isMarkdown) {
    let md = `# MissionQueue Export Report\n\n`;
    md += `## System Status\n\n`;
    md += `* **Active Mode:** \`${queueData.active_mode}\`\n`;
    md += `* **Current Index:** \`${queueData.current_index}\`\n`;
    md += `* **Progress:** \`${progressPercent}%\` (${completedCount}/${totalCount} Tasks Completed)\n`;
    md += `* **Next Runnable Task:** ${nextTask ? `\`${nextTask.id}\` - *${nextTask.title}*` : '`None`'}\n\n`;

    md += `### Summary metrics\n\n`;
    md += `| Status | Count |\n`;
    md += `| :--- | :--- |\n`;
    md += `| **Total Tasks** | ${totalCount} |\n`;
    md += `| **Completed** | ${completedCount} |\n`;
    md += `| **Failed** | ${failedCount} |\n`;
    md += `| **Pending** | ${pendingCount} |\n`;
    md += `| **Blocked** | ${blockedCount} |\n`;
    if (skippedCount > 0) {
      md += `| **Skipped** | ${skippedCount} |\n`;
    }
    md += `\n`;

    md += `## Task Checklist\n\n`;
    md += `| ID | Status | Title | Type | Priority | Effective Mode | Blocked By |\n`;
    md += `| :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n`;
    tasks.forEach(task => {
      const effectiveMode = getEffectiveMode(task, queueData.active_mode);
      const incompleteDeps = (task.depends_on || []).filter(depId => !completedIds.has(String(depId)));
      const statusIcon = task.status === 'completed' ? '✓ completed' : (task.status === 'failed' ? '✗ failed' : task.status);
      const blockedByText = incompleteDeps.length > 0 ? incompleteDeps.join(', ') : '-';
      md += `| \`${task.id}\` | \`${statusIcon}\` | ${task.title} | \`${task.type}\` | \`${task.priority}\` | \`${effectiveMode}\` | \`${blockedByText}\` |\n`;
    });
    outputString = md;
  } else {
    // Human-readable format
    let hr = '';
    hr += '================================================================================\n';
    hr += '📊 MISSIONQUEUE STATE EXPORT REPORT\n';
    hr += '================================================================================\n';
    hr += `Active Mode:          ${queueData.active_mode}\n`;
    hr += `Current Index:        ${queueData.current_index}\n`;
    hr += `Next Runnable Task:   ${nextTaskText}\n`;
    hr += `Progress:             ${progressPercent}% (${completedCount}/${totalCount} Tasks Completed)\n`;
    hr += 'Metrics Summary:\n';
    hr += `  Total Tasks:        ${totalCount}\n`;
    hr += `  Completed:          ${completedCount}\n`;
    hr += `  Failed:             ${failedCount}\n`;
    hr += `  Pending:            ${pendingCount}\n`;
    hr += `  Blocked:            ${blockedCount}\n`;
    if (skippedCount > 0) {
      hr += `  Skipped:            ${skippedCount}\n`;
    }
    hr += '--------------------------------------------------------------------------------\n';
    tasks.forEach(task => {
      const effectiveMode = getEffectiveMode(task, queueData.active_mode);
      const incompleteDeps = (task.depends_on || []).filter(depId => !completedIds.has(String(depId)));
      const isBlocked = task.status === 'blocked' || (task.status === 'pending' && incompleteDeps.length > 0);
      const blockedText = isBlocked ? ` [Blocked by: ${incompleteDeps.join(', ')}]` : '';
      hr += `  [${task.status.padEnd(9)}] ID: ${String(task.id).padEnd(4)} "${task.title}" (${task.type} | ${task.priority} | ${effectiveMode})${blockedText}\n`;
    });
    hr += '================================================================================';
    outputString = hr;
  }

  if (outputPath) {
    try {
      const resolvedPath = path.resolve(outputPath);
      fs.writeFileSync(resolvedPath, outputString, 'utf8');
      console.log(`✅ Queue state successfully exported to: ${outputPath}`);
    } catch (err) {
      console.error(`❌ Error writing export file: ${err.message}`);
      process.exit(1);
    }
  } else {
    console.log(outputString);
  }
}

exportQueue();
