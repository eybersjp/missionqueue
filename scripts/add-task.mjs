import {
  loadQueue,
  saveQueue,
  validateQueue,
  VALID_MODES,
  VALID_TYPES,
  VALID_PRIORITIES,
  getEffectiveMode
} from './lib/queue-utils.mjs';

function parseArgs(args) {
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
  const modeOverride = options.modeOverride === undefined ? null : options.modeOverride;
  const dependsOnRaw = options.dependsOn;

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
    errors.push(`Mode override must be one of: ${VALID_MODES.join(', ')} (--mode-override).`);
  }

  // Parse and validate dependencies
  let dependsOn = [];
  const existingIds = new Set(queueData.tasks.map(t => String(t.id)));

  if (dependsOnRaw && typeof dependsOnRaw === 'string') {
    dependsOn = dependsOnRaw.split(',').map(s => s.trim()).filter(Boolean);
    dependsOn.forEach(depId => {
      if (!existingIds.has(depId)) {
        errors.push(`Dependency task ID "${depId}" does not exist in the queue.`);
      }
    });
  }

  if (errors.length > 0) {
    console.error('\n❌ Argument Validation Failed:');
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  // 3. Auto-generate next task ID
  let nextIdVal = 1;
  queueData.tasks.forEach(t => {
    const numericId = parseInt(t.id, 10);
    if (!isNaN(numericId) && numericId >= nextIdVal) {
      nextIdVal = numericId + 1;
    }
  });
  const nextId = String(nextIdVal).padStart(3, '0');

  // Determine confirmation requirement based on effective mode
  const effectiveMode = modeOverride || queueData.active_mode;
  const confirmationRequired = effectiveMode === 'governed';

  // 4. Construct new task
  const newTask = {
    id: nextId,
    title: title.trim(),
    type: type,
    priority: priority,
    status: 'pending',
    mode_override: modeOverride,
    depends_on: dependsOn,
    validation_required: true,
    human_confirmation_required: confirmationRequired,
    prompt: prompt.trim()
  };

  // 5. Append and validate against queue schemas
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

addTask();
