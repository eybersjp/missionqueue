import fs from 'fs';
import path from 'path';
import YAML from 'yaml';

export const VALID_MODES = ['autopilot', 'governed'];
export const VALID_TYPES = [
  'analysis',
  'feature',
  'bug-fix',
  'documentation',
  'refactor',
  'test',
  'database',
  'api',
  'ui',
  'setup',
  'security',
  'release'
];
export const VALID_PRIORITIES = ['critical', 'high', 'medium', 'low'];
export const VALID_STATUSES = [
  'pending',
  'analyzing',
  'awaiting_confirmation',
  'implementing',
  'validating',
  'completed',
  'failed',
  'skipped',
  'blocked'
];

export const QUEUE_PATH = path.resolve('.agent/queue/queue.yaml');
export const COMPLETED_PATH = path.resolve('.agent/queue/completed.yaml');
export const FAILED_PATH = path.resolve('.agent/queue/failed.yaml');

/**
 * Loads and parses a YAML file.
 */
export function loadYamlFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at ${filePath}`);
  }
  const content = fs.readFileSync(filePath, 'utf8');
  return YAML.parse(content);
}

/**
 * Writes data to a YAML file, preserving formatting.
 */
export function saveYamlFile(filePath, data) {
  const content = YAML.stringify(data);
  fs.writeFileSync(filePath, content, 'utf8');
}

/**
 * Loads the active queue configuration.
 */
export function loadQueue() {
  return loadYamlFile(QUEUE_PATH);
}

/**
 * Saves the active queue configuration.
 */
export function saveQueue(queueData) {
  saveYamlFile(QUEUE_PATH, queueData);
}

/**
 * Validates queue structure.
 * Returns an array of error messages. Empty array means validation passed.
 */
/**
 * Detects circular dependencies in the tasks array and returns the cycle path if found.
 */
export function detectCycles(tasks) {
  if (!Array.isArray(tasks)) return null;
  const adj = {};
  for (const t of tasks) {
    if (t && t.id !== undefined && t.id !== null) {
      adj[String(t.id)] = Array.isArray(t.depends_on) ? t.depends_on.map(String) : [];
    }
  }

  const state = {}; // id -> 0: unvisited, 1: visiting, 2: visited
  const pathStack = [];

  function dfs(u) {
    state[u] = 1;
    pathStack.push(u);

    const neighbors = adj[u] || [];
    for (const v of neighbors) {
      if (state[v] === 1) {
        const cycleIdx = pathStack.indexOf(v);
        if (cycleIdx !== -1) {
          const cyclePath = pathStack.slice(cycleIdx);
          cyclePath.push(v);
          return cyclePath;
        }
        return [v, u, v];
      } else if (!state[v]) {
        const cycle = dfs(v);
        if (cycle) return cycle;
      }
    }

    pathStack.pop();
    state[u] = 2;
    return null;
  }

  for (const t of tasks) {
    if (t && t.id !== undefined && t.id !== null) {
      const u = String(t.id);
      if (!state[u]) {
        const cycle = dfs(u);
        if (cycle) return cycle;
      }
    }
  }
  return null;
}

/**
 * Validates queue structure.
 * Returns an array of error messages. Empty array means validation passed.
 */
export function validateQueue(doc) {
  const errors = [];

  if (!doc) {
    return ['YAML configuration is empty.'];
  }

  // 1. Validate version
  if (doc.version === undefined) {
    errors.push("Missing 'version' field.");
  } else if (typeof doc.version !== 'number' || doc.version < 1) {
    errors.push(`Invalid version: ${doc.version}. Must be a number >= 1.`);
  }

  // 2. Validate active_mode
  if (doc.active_mode === undefined) {
    errors.push("Missing 'active_mode' field.");
  } else if (!VALID_MODES.includes(doc.active_mode)) {
    errors.push(`Invalid active_mode: "${doc.active_mode}". Must be one of: ${VALID_MODES.join(', ')}.`);
  }

  // 3. Validate current_index
  if (doc.current_index === undefined) {
    errors.push("Missing 'current_index' field.");
  } else if (typeof doc.current_index !== 'number' || doc.current_index < 0 || !Number.isInteger(doc.current_index)) {
    errors.push(`Invalid current_index: ${doc.current_index}. Must be a non-negative integer.`);
  } else if (doc.tasks && Array.isArray(doc.tasks)) {
    const numTasks = doc.tasks.length;
    if (numTasks === 0) {
      if (doc.current_index !== 0) {
        errors.push(`Invalid current_index: ${doc.current_index}. Queue has no tasks, so current_index must be 0.`);
      }
    } else if (doc.current_index >= numTasks) {
      errors.push(`Invalid current_index: ${doc.current_index}. Must be within task bounds (0 to ${numTasks - 1}).`);
    }
  }

  // 4. Validate tasks list
  if (doc.tasks === undefined) {
    errors.push("Missing 'tasks' list.");
  } else if (!Array.isArray(doc.tasks)) {
    errors.push("'tasks' must be an array.");
  } else {
    const taskIds = new Set();
    const taskMap = new Map();

    // Collect IDs
    doc.tasks.forEach((task, idx) => {
      if (!task || typeof task !== 'object') {
        errors.push(`Task at index ${idx} is not a valid object.`);
        return;
      }
      if (task.id !== undefined && task.id !== null) {
        const idStr = String(task.id);
        if (taskIds.has(idStr)) {
          errors.push(`Duplicate task ID found: "${idStr}".`);
        }
        taskIds.add(idStr);
        taskMap.set(idStr, task);
      } else {
        errors.push(`Task at index ${idx} is missing an 'id'.`);
      }
    });

    // Validate tasks fields
    doc.tasks.forEach((task, idx) => {
      if (!task || typeof task !== 'object') return;
      const label = task.id !== undefined && task.id !== null ? `Task "${task.id}"` : `Task at index ${idx}`;

      const requiredFields = [
        'title',
        'type',
        'priority',
        'status',
        'mode_override',
        'depends_on',
        'validation_required',
        'human_confirmation_required',
        'prompt'
      ];
      requiredFields.forEach(field => {
        if (task[field] === undefined) {
          errors.push(`${label} is missing required field "${field}".`);
        }
      });

      if (task.title && typeof task.title !== 'string') {
        errors.push(`${label} title must be a string.`);
      }

      if (task.type && !VALID_TYPES.includes(task.type)) {
        errors.push(`${label} has invalid type "${task.type}". Must be one of: ${VALID_TYPES.join(', ')}.`);
      }

      if (task.priority && !VALID_PRIORITIES.includes(task.priority)) {
        errors.push(`${label} has invalid priority "${task.priority}". Must be one of: ${VALID_PRIORITIES.join(', ')}.`);
      }

      if (task.status && !VALID_STATUSES.includes(task.status)) {
        errors.push(`${label} has invalid status "${task.status}". Must be one of: ${VALID_STATUSES.join(', ')}.`);
      }

      if (task.mode_override !== undefined && task.mode_override !== null && !VALID_MODES.includes(task.mode_override)) {
        errors.push(`${label} has invalid mode_override "${task.mode_override}". Must be null, autopilot, or governed.`);
      }

      if (task.depends_on) {
        if (!Array.isArray(task.depends_on)) {
          errors.push(`${label} depends_on must be an array.`);
        } else {
          const depSet = new Set();
          task.depends_on.forEach(depId => {
            const depIdStr = String(depId);
            
            // Check self-dependency
            if (task.id !== undefined && task.id !== null && depIdStr === String(task.id)) {
              errors.push(`${label} depends on itself.`);
            }

            // Check duplicate dependency
            if (depSet.has(depIdStr)) {
              errors.push(`${label} contains duplicate dependency ID "${depIdStr}".`);
            }
            depSet.add(depIdStr);

            // Check existence
            if (!taskIds.has(depIdStr)) {
              errors.push(`${label} depends on non-existent task ID "${depIdStr}".`);
            } else {
              // Check failed or skipped tasks
              const depTask = taskMap.get(depIdStr);
              if (depTask) {
                if (depTask.status === 'failed') {
                  errors.push(`${label} depends on failed task "${depIdStr}".`);
                } else if (depTask.status === 'skipped') {
                  errors.push(`${label} depends on skipped task "${depIdStr}".`);
                }
              }
            }
          });
        }
      }

      if (task.validation_required !== undefined && typeof task.validation_required !== 'boolean') {
        errors.push(`${label} validation_required must be a boolean.`);
      }

      if (task.human_confirmation_required !== undefined && typeof task.human_confirmation_required !== 'boolean') {
        errors.push(`${label} human_confirmation_required must be a boolean.`);
      }

      if (task.prompt && typeof task.prompt !== 'string') {
        errors.push(`${label} prompt must be a string.`);
      }
    });

    // Check circular dependencies
    const cycle = detectCycles(doc.tasks);
    if (cycle) {
      errors.push(`Circular dependency detected: ${cycle.join(' -> ')}`);
    }
  }

  return errors;
}

/**
 * Returns the effective mode for a task (taking task override or global mode).
 */
export function getEffectiveMode(task, activeMode) {
  return task.mode_override || activeMode;
}

/**
 * Finds the next runnable task whose status is 'pending' and all dependencies are completed.
 */
export function getNextRunnableTask(queueData) {
  if (!queueData || !Array.isArray(queueData.tasks)) {
    return null;
  }

  // Create a set of completed tasks
  const completedTasks = new Set();
  queueData.tasks.forEach(task => {
    if (task.status === 'completed') {
      completedTasks.add(String(task.id));
    }
  });

  // Find the first pending task whose dependencies are satisfied
  for (const task of queueData.tasks) {
    if (task.status === 'pending') {
      const dependenciesMet = task.depends_on.every(depId => completedTasks.has(String(depId)));
      if (dependenciesMet) {
        return task;
      }
    }
  }

  return null;
}

/**
 * Asserts if a task ID is valid and exists in the queue.
 */
export function assertValidTaskId(queueData, taskId) {
  if (!queueData || !Array.isArray(queueData.tasks)) {
    throw new Error('Queue data is invalid.');
  }
  const task = queueData.tasks.find(t => String(t.id) === String(taskId));
  if (!task) {
    throw new Error(`Task ID "${taskId}" not found in the queue.`);
  }
  return task;
}

/**
 * Appends a task to the completed.yaml list.
 */
export function appendCompletedTask(completedTask) {
  let log = { completed_tasks: [] };
  if (fs.existsSync(COMPLETED_PATH)) {
    try {
      log = loadYamlFile(COMPLETED_PATH) || { completed_tasks: [] };
      if (!log.completed_tasks) log.completed_tasks = [];
    } catch (e) {
      // Create new if corrupted
    }
  }
  log.completed_tasks.push(completedTask);
  saveYamlFile(COMPLETED_PATH, log);
}

/**
 * Appends a task to the failed.yaml list.
 */
export function appendFailedTask(failedTask) {
  let log = { failed_tasks: [] };
  if (fs.existsSync(FAILED_PATH)) {
    try {
      log = loadYamlFile(FAILED_PATH) || { failed_tasks: [] };
      if (!log.failed_tasks) log.failed_tasks = [];
    } catch (e) {
      // Create new if corrupted
    }
  }
  log.failed_tasks.push(failedTask);
  saveYamlFile(FAILED_PATH, log);
}
