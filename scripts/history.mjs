import fs from 'fs';
import {
  COMPLETED_PATH,
  FAILED_PATH,
  loadYamlFile
} from './lib/queue-utils.mjs';

function showHistory() {
  console.log('================================================================================');
  console.log('📜 MISSIONQUEUE HISTORICAL WORKLOG');
  console.log('================================================================================');

  let completedTasks = [];
  let failedTasks = [];

  // 1. Read completed.yaml
  if (fs.existsSync(COMPLETED_PATH)) {
    try {
      const data = loadYamlFile(COMPLETED_PATH);
      if (data && Array.isArray(data.completed_tasks)) {
        completedTasks = data.completed_tasks;
      }
    } catch (err) {
      console.warn(`⚠️ Warning: Failed to parse completed task logs: ${err.message}`);
    }
  }

  // 2. Read failed.yaml
  if (fs.existsSync(FAILED_PATH)) {
    try {
      const data = loadYamlFile(FAILED_PATH);
      if (data && Array.isArray(data.failed_tasks)) {
        failedTasks = data.failed_tasks;
      }
    } catch (err) {
      console.warn(`⚠️ Warning: Failed to parse failed task logs: ${err.message}`);
    }
  }

  console.log(`Summary:`);
  console.log(`  - Completed Tasks: ${completedTasks.length}`);
  console.log(`  - Failed Tasks:    ${failedTasks.length}`);
  console.log('--------------------------------------------------------------------------------');

  // 3. Print Completed Tasks details
  console.log('\n--- COMPLETED TASKS WORKLOG ---');
  if (completedTasks.length === 0) {
    console.log('  No completed tasks logged.');
  } else {
    completedTasks.forEach((task, idx) => {
      console.log(`  [✓] ID: ${task.id.padEnd(4)} Title: "${task.title}"`);
      console.log(`      Timestamp: ${task.completed_at || 'unknown'}`);
      console.log(`      Mode Used: ${task.mode_used || 'unknown'}`);
      console.log(`      Notes:     ${task.notes || 'none'}`);
      console.log('');
    });
  }

  // 4. Print Failed Tasks details
  console.log('--- FAILED TASKS WORKLOG ---');
  if (failedTasks.length === 0) {
    console.log('  No failed tasks logged.');
  } else {
    failedTasks.forEach((task, idx) => {
      console.log(`  [✗] ID: ${task.id.padEnd(4)} Title: "${task.title}"`);
      console.log(`      Timestamp: ${task.failed_at || 'unknown'}`);
      console.log(`      Reason:    ${task.error || 'unknown'}`);
      console.log(`      Recovery:  ${task.recovery_steps || 'none'}`);
      console.log('');
    });
  }

  console.log('--------------------------------------------------------------------------------');
  
  // Latest completion highlight
  if (completedTasks.length > 0) {
    const latestComp = completedTasks[completedTasks.length - 1];
    console.log(`Latest Completion: [✓] Task "${latestComp.id}" - "${latestComp.title}" at ${latestComp.completed_at}`);
  }
  
  // Latest failure highlight
  if (failedTasks.length > 0) {
    const latestFail = failedTasks[failedTasks.length - 1];
    console.log(`Latest Failure:    [✗] Task "${latestFail.id}" - "${latestFail.title}" at ${latestFail.failed_at}`);
  }
  console.log('================================================================================');
}

showHistory();
