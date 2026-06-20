import fs from 'fs';
import path from 'path';
import { loadQueue, validateQueue, QUEUE_PATH } from './lib/queue-utils.mjs';

function runDoctor() {
  const isJson = process.argv.includes('--json');

  if (!isJson) {
    console.log('================================================================================');
    console.log('🏥 MISSIONQUEUE HEALTH DIAGNOSTIC REPORT (DOCTOR)');
    console.log('================================================================================');
  }

  let criticalFailure = false;
  const passes = [];
  const warnings = [];
  const failures = [];

  // Helper to add report statuses
  const pass = (msg) => passes.push(msg);
  const warn = (msg) => warnings.push(msg);
  const fail = (msg) => {
    failures.push(msg);
    criticalFailure = true;
  };

  // 1. Check required folders exist
  const REQUIRED_FOLDERS = [
    '.agent/queue',
    '.agent/queue/templates',
    '.agent/queue/modes',
    '.agent/queue/schema',
    '.agent/workflows',
    '.context',
    'prompts',
    'scripts'
  ];
  REQUIRED_FOLDERS.forEach(folder => {
    if (fs.existsSync(path.resolve(folder))) {
      pass(`Folder exists: "${folder}"`);
    } else {
      fail(`Missing required folder: "${folder}"`);
    }
  });

  // 2. Check package.json scripts and metadata
  const packageJsonPath = path.resolve('package.json');
  if (!fs.existsSync(packageJsonPath)) {
    fail('package.json file not found in the workspace root.');
  } else {
    try {
      const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

      // Check metadata
      if (pkg.name !== 'missionqueue') {
        warn(`package.json "name" is "${pkg.name}", expected "missionqueue".`);
      } else {
        pass('package.json "name" is "missionqueue"');
      }

      if (pkg.type !== 'module') {
        fail('package.json "type" must be "module" to support ES modules.');
      } else {
        pass('package.json "type" is "module"');
      }

      if (pkg.license !== 'MIT') {
        warn(`package.json "license" is "${pkg.license}", expected "MIT".`);
      } else {
        pass('package.json "license" is "MIT"');
      }

      // Check required scripts
      const REQUIRED_SCRIPTS = [
        'validate',
        'validate:queue',
        'validate:yaml',
        'validate:examples',
        'queue:next',
        'queue:complete',
        'queue:fail',
        'queue:reset',
        'queue:init',
        'queue:add',
        'queue:list',
        'queue:doctor',
        'queue:history'
      ];
      if (!pkg.scripts) {
        fail('package.json has no "scripts" section defined.');
      } else {
        REQUIRED_SCRIPTS.forEach(scriptName => {
          if (pkg.scripts[scriptName]) {
            pass(`package.json script exists: "${scriptName}"`);
          } else {
            fail(`package.json script missing: "${scriptName}"`);
          }
        });
      }
    } catch (err) {
      fail(`Failed to parse package.json: ${err.message}`);
    }
  }

  // 3. Check gitignore safety
  const gitignorePath = path.resolve('.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    warn('Missing .gitignore file in workspace root.');
  } else {
    const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
    const ignoresNodeModules = /node_modules(\/)?/.test(gitignoreContent);
    const ignoresEnv = /\.env(\.\w+)?/.test(gitignoreContent);

    if (ignoresNodeModules) {
      pass('.gitignore correctly ignores "node_modules"');
    } else {
      warn('.gitignore does not ignore "node_modules"');
    }

    if (ignoresEnv) {
      pass('.gitignore correctly ignores ".env" files');
    } else {
      warn('.gitignore does not ignore ".env" files');
    }
  }

  // 4. Check active queue configuration
  if (!fs.existsSync(QUEUE_PATH)) {
    fail(`Active queue config not found at: ${QUEUE_PATH}`);
  } else {
    try {
      const queueData = loadQueue();
      const schemaErrors = validateQueue(queueData);
      if (schemaErrors.length > 0) {
        fail(`Active queue has schema errors: ${schemaErrors.join(', ')}`);
      } else {
        pass('Active queue config is schema-valid');
      }

      if (!queueData.tasks || queueData.tasks.length === 0) {
        warn('Active queue has 0 tasks.');
      } else {
        pass(`Active queue contains ${queueData.tasks.length} tasks`);
      }
    } catch (err) {
      fail(`Active queue failed to load/parse: ${err.message}`);
    }
  }

  // 5. Scan for obvious private references
  const PRIVATE_WORDS = ['SS' + 'TECH', 'Helios' + 'OS', 'So' + 'lar', 'Legal ' + 'Matters', 'antigravity ' + 'brain', 'private ' + 'project'];
  let foundPrivateRef = false;
  
  const filesToScan = [
    'package.json',
    'README.md',
    'docs/getting-started.md',
    '.context/system_prompt.md',
    '.agent/queue/queue.yaml'
  ];

  filesToScan.forEach(filePath => {
    const fullPath = path.resolve(filePath);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      PRIVATE_WORDS.forEach(word => {
        if (content.toLowerCase().includes(word.toLowerCase())) {
          warn(`Possible private reference "${word}" found in file: ${filePath}`);
          foundPrivateRef = true;
        }
      });
      if (content.includes('C:' + '\\Users') || content.includes('file:' + '///C:')) {
        warn(`Absolute local Windows path found in file: ${filePath}`);
        foundPrivateRef = true;
      }
    }
  });
  if (!foundPrivateRef) {
    pass('No obvious private reference or local path references detected.');
  }

  // Build recommended actions list
  const recommended_actions = [];
  if (failures.length > 0) {
    failures.forEach(f => {
      if (f.includes('Folder') || f.includes('required folder')) {
        recommended_actions.push('Restore the missing directory structure or run init.');
      } else if (f.includes('package.json')) {
        recommended_actions.push('Fix metadata, type: module, or missing scripts in package.json.');
      } else if (f.includes('Active queue')) {
        recommended_actions.push('Initialize or fix validation errors in .agent/queue/queue.yaml.');
      }
    });
  }
  if (warnings.length > 0) {
    warnings.forEach(w => {
      if (w.includes('.gitignore')) {
        recommended_actions.push('Ensure node_modules and sensitive files are ignored in .gitignore.');
      } else if (w.includes('private reference') || w.includes('Absolute local')) {
        recommended_actions.push('Clean private references or local path references from repository files.');
      } else if (w.includes('0 tasks')) {
        recommended_actions.push('Add tasks to the active queue using npm run queue:add.');
      }
    });
  }
  const uniqueActions = [...new Set(recommended_actions)];
  const status = failures.length > 0 ? 'fail' : (warnings.length > 0 ? 'warn' : 'pass');

  if (isJson) {
    const report = {
      status,
      checks: passes,
      warnings,
      failures,
      recommended_actions: uniqueActions
    };
    console.log(JSON.stringify(report, null, 2));
    process.exit(criticalFailure ? 1 : 0);
  }

  // Print results
  console.log('\n--- PASSES ---');
  passes.forEach(msg => console.log(`  [PASS] ${msg}`));

  if (warnings.length > 0) {
    console.log('\n--- WARNINGS ---');
    warnings.forEach(msg => console.log(`  [WARN] ${msg}`));
  }

  if (failures.length > 0) {
    console.log('\n--- FAILURES ---');
    failures.forEach(msg => console.log(`  [FAIL] ${msg}`));
  }

  console.log('================================================================================');
  if (criticalFailure) {
    console.log('❌ MISSIONQUEUE DOCTOR DETECTED CRITICAL ERRORS. PLEASE FIX CRITICAL FAILURES.');
    console.log('================================================================================');
    process.exit(1);
  } else {
    console.log('✅ MISSIONQUEUE SYSTEM IS HEALTHY AND READY.');
    console.log('================================================================================');
  }
}

runDoctor();
