#!/usr/bin/env node

import { fork } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const COMMAND_MAP = {
  init: 'init-queue.mjs',
  validate: 'validate-queue.mjs',
  next: 'next-task.mjs',
  list: 'list-tasks.mjs',
  add: 'add-task.mjs',
  complete: 'complete-task.mjs',
  fail: 'fail-task.mjs',
  reset: 'reset-task.mjs',
  doctor: 'doctor.mjs',
  history: 'history.mjs'
};

function printHelp() {
  console.log(`================================================================================
🎯 MISSIONQUEUE CLI - COMMAND REFERENCE
================================================================================
MissionQueue is a product-agnostic, lightweight, dual-mode dev queue CLI.

COMMAND LIST:
  init          Initialize active queue, prompt templates, and system prompt.
  validate      Run queue validation checks on the active queue.
  list          Display all tasks, summary counts, and current progress.
  next          Inspect the next runnable pending task in the queue.
  add           Append a new task dynamically to the active queue.
  complete      Mark a specific task as completed. (Runs git diff porcelain logger)
  fail          Mark a specific task as failed.
  reset         Reset the active queue (set index to 0 and all tasks to pending).
  doctor        Perform a system health check of folders, scripts, and refs.
  history       Inspect historical completed and failed task logs.
  help          Show this command and argument reference guide.

COMMAND EXAMPLES:
  node scripts/missionqueue.mjs init
  node scripts/missionqueue.mjs list
  node scripts/missionqueue.mjs list --json
  node scripts/missionqueue.mjs next
  node scripts/missionqueue.mjs doctor --json
  node scripts/missionqueue.mjs add --title "Refactor routing" --type refactor --priority medium --prompt "Update Next.js routes" --mode autopilot --depends-on 001,002

NPM USAGE EXAMPLES:
  npm run mq -- help
  npm run mq -- list
  npm run mq -- list --json
  npm run mq -- next --json
  npm run mq -- doctor --json
  npm run mq -- add -- --title "New task" --type feature --priority high --prompt "Implement task details"

JSON MODE EXAMPLES:
  By adding the \`--json\` option to commands like \`list\`, \`next\`, \`doctor\`, and \`history\`,
  MissionQueue outputs machine-readable JSON data with zero human-facing emojis or dividers.
  This allows coding agents and CI engines to consume output directly.

SAFE DEFAULT GUIDANCE:
  By default, MissionQueue runs in Governed mode. In this mode, tasks require a formal
  step-by-step implementation plan and human approval before file edits are allowed.
  We recommend using Governed mode for all tasks involving non-trivial codebase edits.

⚠️  AUTOPILOT MODE WARNING:
  Autopilot mode runs tasks automatically, bypassing human confirmation checkpoints.
  ONLY use autopilot mode for low-risk, self-contained tasks (e.g. documentation,
  unit test files, minor styling updates). Never run autopilot mode on database schema
  changes or complex refactoring without a backup or active git branch staging.

DOCUMENTATION LINKS:
  * Getting Started: docs/getting-started.md
  * CLI Manual: docs/cli.md
================================================================================`);
}

function runCLI() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  const scriptFile = COMMAND_MAP[command];
  if (!scriptFile) {
    console.error(`❌ Unknown command: "${command}"`);
    printHelp();
    process.exit(1);
  }

  const scriptPath = path.resolve(__dirname, scriptFile);
  const childArgs = args.slice(1);

  const child = fork(scriptPath, childArgs);

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

runCLI();
