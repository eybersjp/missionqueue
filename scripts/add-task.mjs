import { fileURLToPath } from 'url';
import path from 'path';
import {
  loadQueue,
  saveQueue,
  validateQueue,
  VALID_MODES,
  VALID_TYPES,
  VALID_PRIORITIES,
  getEffectiveMode
} from './lib/queue-utils.mjs';

export function parseArgs(args) {
  const parsed = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2).replace(/-([a-z])/g, g => g[1].toUpperCase());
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

function addTask() {
  const rawArgs = process.argv.slice(2);
  const options = parseArgs(rawArgs);

  const title = options.title;
  const type = options.type;
  const priority = options.priority;
  const prompt = options.prompt;

  // --mode option (maps to modeOverride)
  const modeVal = options.mode !== undefined ? options.mode : options.modeOverride;
  const modeOverride = modeVal === undefined ? null : modeVal;

  // 1. Load queue
  let queueData;
  try {
    queueData = loadQueue();
  } catch (err) {
    console.error(`❌ Error loading queue: ${err.message}`);
    process.exit(1);
  }

  // 2. Validate CLI arguments
  const errors = [];

  if (!title || typeof title !== 'string' || !title.trim()) {
    errors.push('Title must be a non-empty string (--title).');
  }
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    errors.push('Prompt must be a non-empty string (--prompt).');
  }
  if (!type || !VALID_TYPES.includes(type)) {
    errors.push(`Type must be one of: ${VALID_TYPES.join(', ')} (--type).`);
  }
  if (!priority || !VALID_PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(', ')} (--priority).`);
  }
  if (modeOverride !== null && !VALID_MODES.includes(modeOverride)) {
    errors.push(`Mode override must be one of: ${VALID_MODES.join(', ')} (--mode).`);
  }

  // Auto-generate next task ID to check self-dependency
  let nextIdVal = 1;
  (queueData.tasks || []).forEach(t => {
    const numericId = parseInt(t.id, 10);
    if (!isNaN(numericId) && numericId >= nextIdVal) {
      nextIdVal = numericId + 1;
    }
  });
  const nextId = String(nextIdVal).padStart(3, '0');

  // Parse and validate dependencies
  let dependsOn = [];
  const existingIds = new Set((queueData.tasks || []).map(t => String(t.id)));
  const dependsOnRaw = options.dependsOn !== undefined ? options.dependsOn : options.dependsOnRaw;

  if (dependsOnRaw && typeof dependsOnRaw === 'string') {
    dependsOn = dependsOnRaw.split(',').map(s => s.trim()).filter(Boolean);
    dependsOn.forEach(depId => {
      if (!/^\d+$/.test(depId)) {
        errors.push(`Invalid task ID format: "${depId}". Task IDs must be numeric strings.`);
      }
      if (!existingIds.has(depId)) {
        errors.push(`Dependency task ID "${depId}" does not exist in the queue.`);
      }
      if (depId === nextId) {
        errors.push(`Task cannot depend on itself (self-dependency: "${depId}").`);
      }
    });
  }

  if (errors.length > 0) {
    console.error('\n❌ Argument Validation Failed:');
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  // Determine configuration settings
  const effectiveMode = modeOverride || queueData.active_mode;
  const validationRequired = options.noValidation === true ? false : true;
  
  let confirmationRequired = effectiveMode === 'governed';
  if (options.noConfirmation === true) {
    confirmationRequired = false;
  }

  // Print safety warning in human mode if --no-confirmation is set
  if (options.noConfirmation === true) {
    console.warn('\n⚠️  SAFETY WARNING: Task added with --no-confirmation. This bypasses human confirmation gates for this task!\n');
  }

  // 4. Construct new task
  const newTask = {
    id: nextId,
    title: title.trim(),
    type: type,
    priority: priority,
    status: 'pending',
    mode_override: modeOverride,
    depends_on: dependsOn,
    validation_required: validationRequired,
    human_confirmation_required: confirmationRequired,
    prompt: prompt.trim()
  };

  // 5. Append and validate against queue schemas
  if (!queueData.tasks) {
    queueData.tasks = [];
  }
  queueData.tasks.push(newTask);

  const schemaErrors = validateQueue(queueData);
  if (schemaErrors.length > 0) {
    console.error('\n❌ Schema Validation Failed after adding task:');
    schemaErrors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  // 6. Save updated queue
  try {
    saveQueue(queueData);
  } catch (err) {
    console.error(`❌ Error saving queue: ${err.message}`);
    process.exit(1);
  }

  console.log('================================================================================');
  console.log('✅ TASK SUCCESSFULLY ADDED');
  console.log('================================================================================');
  console.log(`Task ID:               ${newTask.id}`);
  console.log(`Title:                 ${newTask.title}`);
  console.log(`Type:                  ${newTask.type}`);
  console.log(`Priority:              ${newTask.priority}`);
  console.log(`Status:                ${newTask.status}`);
  console.log(`Mode Override:         ${newTask.mode_override}`);
  console.log(`Depends On:            [${newTask.depends_on.join(', ')}]`);
  console.log(`Validation Required:   ${newTask.validation_required}`);
  console.log(`Confirmation Required: ${newTask.human_confirmation_required}`);
  console.log('--------------------------------------------------------------------------------');
  console.log('Prompt:');
  console.log(newTask.prompt);
  console.log('================================================================================');
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  addTask();
}
