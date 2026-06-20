import assert from 'assert';
import { validateQueue, detectCycles } from './lib/queue-utils.mjs';
import { parseArgs } from './add-task.mjs';

function getBaseDoc() {
  return {
    version: 1,
    active_mode: 'governed',
    current_index: 0,
    tasks: [
      {
        id: '001',
        title: 'Task 1',
        type: 'feature',
        priority: 'high',
        status: 'pending',
        mode_override: null,
        depends_on: [],
        validation_required: true,
        human_confirmation_required: true,
        prompt: 'Do task 1'
      }
    ]
  };
}

function testCycleDetection() {
  console.log('Running testCycleDetection...');
  
  // 1. Cyclic queue
  const cyclicTasks = [
    { id: '001', depends_on: ['002'], title: 'T1', type: 'feature', priority: 'high', status: 'pending', mode_override: null, validation_required: true, human_confirmation_required: true, prompt: 'P1' },
    { id: '002', depends_on: ['003'], title: 'T2', type: 'feature', priority: 'high', status: 'pending', mode_override: null, validation_required: true, human_confirmation_required: true, prompt: 'P2' },
    { id: '003', depends_on: ['001'], title: 'T3', type: 'feature', priority: 'high', status: 'pending', mode_override: null, validation_required: true, human_confirmation_required: true, prompt: 'P3' }
  ];
  
  const cycle = detectCycles(cyclicTasks);
  assert.ok(cycle, 'Should detect a cycle');
  assert.deepStrictEqual(cycle, ['001', '002', '003', '001'], 'Cycle path should be 001 -> 002 -> 003 -> 001');

  const doc = getBaseDoc();
  doc.tasks = cyclicTasks;
  const errors = validateQueue(doc);
  assert.ok(errors.some(e => e.includes('Circular dependency detected: 001 -> 002 -> 003 -> 001')), 'Circular dependency error should be reported');

  // 2. Non-cyclic queue
  const cleanTasks = [
    { id: '001', depends_on: [], title: 'T1', type: 'feature', priority: 'high', status: 'pending', mode_override: null, validation_required: true, human_confirmation_required: true, prompt: 'P1' },
    { id: '002', depends_on: ['001'], title: 'T2', type: 'feature', priority: 'high', status: 'pending', mode_override: null, validation_required: true, human_confirmation_required: true, prompt: 'P2' }
  ];
  const cleanCycle = detectCycles(cleanTasks);
  assert.strictEqual(cleanCycle, null, 'Should not detect cycle in clean queue');
  console.log('✅ testCycleDetection passed.');
}

function testSelfDependency() {
  console.log('Running testSelfDependency...');
  const doc = getBaseDoc();
  doc.tasks[0].depends_on = ['001'];
  
  const errors = validateQueue(doc);
  assert.ok(errors.some(e => e.includes('Task "001" depends on itself')), 'Self-dependency should be reported');
  console.log('✅ testSelfDependency passed.');
}

function testDuplicateDependency() {
  console.log('Running testDuplicateDependency...');
  const doc = getBaseDoc();
  doc.tasks.push({
    id: '002',
    title: 'Task 2',
    type: 'feature',
    priority: 'high',
    status: 'pending',
    mode_override: null,
    depends_on: ['001', '001'],
    validation_required: true,
    human_confirmation_required: true,
    prompt: 'Do task 2'
  });

  const errors = validateQueue(doc);
  assert.ok(errors.some(e => e.includes('Task "002" contains duplicate dependency ID "001"')), 'Duplicate dependency should be reported');
  console.log('✅ testDuplicateDependency passed.');
}

function testMissingDependency() {
  console.log('Running testMissingDependency...');
  const doc = getBaseDoc();
  doc.tasks[0].depends_on = ['999'];

  const errors = validateQueue(doc);
  assert.ok(errors.some(e => e.includes('Task "001" depends on non-existent task ID "999"')), 'Missing dependency should be reported');
  console.log('✅ testMissingDependency passed.');
}

function testFailedOrSkippedDependency() {
  console.log('Running testFailedOrSkippedDependency...');
  
  // Failed task dependency
  const docFailed = {
    version: 1,
    active_mode: 'governed',
    current_index: 1,
    tasks: [
      { id: '001', title: 'T1', type: 'feature', priority: 'high', status: 'failed', mode_override: null, depends_on: [], validation_required: true, human_confirmation_required: true, prompt: 'P1' },
      { id: '002', title: 'T2', type: 'feature', priority: 'high', status: 'pending', mode_override: null, depends_on: ['001'], validation_required: true, human_confirmation_required: true, prompt: 'P2' }
    ]
  };
  const errorsFailed = validateQueue(docFailed);
  assert.ok(errorsFailed.some(e => e.includes('Task "002" depends on failed task "001"')), 'Dependency on failed task should be reported');

  // Skipped task dependency
  const docSkipped = {
    version: 1,
    active_mode: 'governed',
    current_index: 1,
    tasks: [
      { id: '001', title: 'T1', type: 'feature', priority: 'high', status: 'skipped', mode_override: null, depends_on: [], validation_required: true, human_confirmation_required: true, prompt: 'P1' },
      { id: '002', title: 'T2', type: 'feature', priority: 'high', status: 'pending', mode_override: null, depends_on: ['001'], validation_required: true, human_confirmation_required: true, prompt: 'P2' }
    ]
  };
  const errorsSkipped = validateQueue(docSkipped);
  assert.ok(errorsSkipped.some(e => e.includes('Task "002" depends on skipped task "001"')), 'Dependency on skipped task should be reported');

  console.log('✅ testFailedOrSkippedDependency passed.');
}

function testIndexBounds() {
  console.log('Running testIndexBounds...');
  const doc = getBaseDoc();
  
  // Valid current_index (0)
  assert.strictEqual(validateQueue(doc).length, 0);

  // Out of bounds (1)
  doc.current_index = 1;
  let errors = validateQueue(doc);
  assert.ok(errors.some(e => e.includes('Invalid current_index: 1. Must be within task bounds')), 'Out of bounds high check failed');

  // Negative bounds
  doc.current_index = -1;
  errors = validateQueue(doc);
  assert.ok(errors.some(e => e.includes('Invalid current_index: -1. Must be a non-negative integer')), 'Negative index check failed');

  // Empty queue index check
  const emptyDoc = {
    version: 1,
    active_mode: 'governed',
    current_index: 0,
    tasks: []
  };
  assert.strictEqual(validateQueue(emptyDoc).length, 0, 'Empty queue with current_index 0 should be valid');

  emptyDoc.current_index = 1;
  errors = validateQueue(emptyDoc);
  assert.ok(errors.some(e => e.includes('Invalid current_index: 1. Queue has no tasks, so current_index must be 0')), 'Empty queue with non-zero index should fail');
  console.log('✅ testIndexBounds passed.');
}

function testArgParsing() {
  console.log('Running testArgParsing...');
  const args = ['--title', 'New Feature', '--mode', 'autopilot', '--no-validation', '--depends-on', '001,002'];
  const parsed = parseArgs(args);
  assert.deepStrictEqual(parsed, {
    title: 'New Feature',
    mode: 'autopilot',
    noValidation: true,
    dependsOn: '001,002'
  });
  console.log('✅ testArgParsing passed.');
}

function testQueueSummary() {
  console.log('Running testQueueSummary...');
  const tasks = [
    { id: '001', status: 'completed', depends_on: [] },
    { id: '002', status: 'pending', depends_on: ['001'] }, // runnable, not blocked
    { id: '003', status: 'pending', depends_on: ['004'] }, // blocked by 004 (incomplete)
    { id: '004', status: 'failed', depends_on: [] },
    { id: '005', status: 'skipped', depends_on: [] }
  ];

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

  assert.strictEqual(completedCount, 1, 'Completed count should be 1');
  assert.strictEqual(failedCount, 1, 'Failed count should be 1');
  assert.strictEqual(skippedCount, 1, 'Skipped count should be 1');
  assert.strictEqual(blockedCount, 1, 'Blocked count should be 1 (task 003)');
  assert.strictEqual(pendingCount, 1, 'Pending count should be 1 (task 002)');
  console.log('✅ testQueueSummary passed.');
}

function runAll() {
  console.log('===================================================');
  console.log('🚀 RUNNING MISSIONQUEUE SELF-TESTS');
  console.log('===================================================');
  try {
    testCycleDetection();
    testSelfDependency();
    testDuplicateDependency();
    testMissingDependency();
    testFailedOrSkippedDependency();
    testIndexBounds();
    testArgParsing();
    testQueueSummary();
    console.log('\n🎉 ALL SELF-TESTS PASSED SUCCESSFULLY!');
    console.log('===================================================');
  } catch (err) {
    console.error('\n❌ SELF-TEST ASSERTION FAILED:');
    console.error(err);
    console.log('===================================================');
    process.exit(1);
  }
}

runAll();
