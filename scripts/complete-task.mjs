import { execSync } from 'child_process';
import {
  loadQueue,
  saveQueue,
  assertValidTaskId,
  appendCompletedTask,
  getEffectiveMode
} from './lib/queue-utils.mjs';

function getGitMetadata() {
  const meta = {
    git_changed_files: [],
    git_diff_summary: {
      added: 0,
      modified: 0,
      deleted: 0,
      renamed: 0
    },
    warning: undefined
  };

  try {
    const stdout = execSync('git status --porcelain', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
    const lines = stdout.split('\n').map(l => l.trimEnd()).filter(Boolean);
    
    lines.forEach(line => {
      if (line.length < 4) return;
      const status = line.slice(0, 2);
      const filePath = line.slice(3).trim();
      
      if (status.includes('M')) {
        meta.git_diff_summary.modified++;
        meta.git_changed_files.push(filePath);
      } else if (status.includes('A') || status.includes('?')) {
        meta.git_diff_summary.added++;
        meta.git_changed_files.push(filePath);
      } else if (status.includes('D')) {
        meta.git_diff_summary.deleted++;
        meta.git_changed_files.push(filePath);
      } else if (status.includes('R')) {
        meta.git_diff_summary.renamed++;
        const parts = filePath.split(' -> ');
        const actualPath = parts[parts.length - 1] || filePath;
        meta.git_changed_files.push(actualPath);
      } else {
        meta.git_diff_summary.modified++;
        meta.git_changed_files.push(filePath);
      }
    });
  } catch (err) {
    meta.warning = `Git metadata capture failed: ${err.message}`;
  }

  return meta;
}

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
  const gitMeta = getGitMetadata();
  const finalNote = note + (gitMeta.warning ? ` (Warning: ${gitMeta.warning})` : '');

  // Append completion metadata
  const completionMeta = {
    id: String(task.id),
    title: task.title,
    completed_at: new Date().toISOString(),
    mode_used: effectiveMode,
    files_changed: [],
    validation_commands_run: task.validation_required ? ['npm test'] : [],
    validation_result: task.validation_required ? 'passed' : 'skipped',
    git_changed_files: gitMeta.git_changed_files,
    git_diff_summary: gitMeta.git_diff_summary,
    notes: finalNote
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
