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
  history: 'history.mjs',
  templates: 'templates.mjs',
  'use-template': 'use-template.mjs',
  export: 'export-queue.mjs'
};

function printHelp() {
  console.log(`================================================================================
🎯 MISSIONQUEUE CLI - COMMAND REFERENCE
================================================================================
MissionQueue is a product-agnostic, lightweight, dual-mode dev queue CLI.

COMMAND LIST:
  init          Initialize active queue, prompt templates, and system prompt.
                Can specify --template <name> and override with --force.
  validate      Run queue validation checks on the active queue.
  list          Display all tasks, summary counts, and current progress.
  next          Inspect the next runnable pending task in the queue.
  add           Append a new task dynamically to the active queue.
  complete      Mark a specific task as completed. (Runs git diff porcelain logger)
  fail          Mark a specific task as failed.
  reset         Reset the active queue (set index to 0 and all tasks to pending).
  doctor        Perform a system health check of folders, scripts, and refs.
  history       Inspect historical completed and failed task logs.
  templates     List all available project-specific workflow templates.
  use-template  Copy a template queue to .agent/queue/queue.yaml (refuses to
                overwrite unless --force is specified).
  export        Export active queue status. Supports --json, --markdown, and --output <path>.
  help          Show this command and argument reference guide.

COMMAND EXAMPLES:
  node scripts/missionqueue.mjs init
  node scripts/missionqueue.mjs init --template nextjs-app --force
  node scripts/missionqueue.mjs templates
  node scripts/missionqueue.mjs use-template nextjs-app --force
  node scripts/missionqueue.mjs export --markdown
  node scripts/missionqueue.mjs export --json --output state.json
  node scripts/missionqueue.mjs list --json

NPM USAGE EXAMPLES:
  npm run mq -- templates
  npm run mq -- use-template nextjs-app
  npm run mq -- export --markdown
  npm run mq -- init --template nextjs-app --force

JSON & MARKDOWN MODE EXAMPLES:
  By adding the \`--json\` or \`--markdown\` option to commands, MissionQueue can
  output machine-readable data or structured markdown reports directly to stdout.

⚠️  OVERWRITE & FORCE WARNING:
  Commands like \`init\` and \`use-template\` refuse to overwrite your active
  queue configuration file by default. Using the \`--force\` flag overrides this
  protection and will discard your current queue tasks. The completed and failed
  historical log files are never overwritten under any circumstances.

⚠️  AUTOPILOT MODE WARNING:
  Autopilot mode runs tasks automatically, bypassing human confirmation checkpoints.
  ONLY use autopilot mode for low-risk, self-contained tasks (e.g. documentation,
  unit test files, minor styling updates). Never run autopilot mode on database schema
  changes or complex refactoring without a backup or active git branch staging.

DOCUMENTATION LINKS:
  * Getting Started: docs/getting-started.md
  * CLI Manual: docs/cli.md
  * Project Workflow Templates: docs/templates.md
  * Real-Project Integrations: docs/integrations.md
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
