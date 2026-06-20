import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageRoot = path.resolve(__dirname, '..');
const targetRoot = process.cwd();

const DIRECTORIES = [
  '.agent/queue',
  '.agent/queue/modes',
  '.agent/queue/schema',
  '.agent/queue/templates',
  '.agent/workflows',
  '.context',
  'prompts'
];

const FILES_TO_COPY = [
  '.agent/queue/queue.yaml',
  '.agent/queue/completed.yaml',
  '.agent/queue/failed.yaml',
  '.agent/queue/queue-rules.md',
  '.agent/queue/queue-runner.md',
  '.agent/queue/modes/autopilot.md',
  '.agent/queue/modes/governed.md',
  '.agent/queue/schema/queue.schema.json',
  '.agent/queue/templates/api-integration.yaml',
  '.agent/queue/templates/bug-fix.yaml',
  '.agent/queue/templates/database-change.yaml',
  '.agent/queue/templates/documentation.yaml',
  '.agent/queue/templates/refactor.yaml',
  '.agent/queue/templates/saas-mvp.yaml',
  '.agent/queue/templates/test-hardening.yaml',
  '.agent/queue/templates/ui-redesign.yaml',
  '.agent/workflows/missionqueue-autopilot.md',
  '.agent/workflows/missionqueue-governed.md',
  '.agent/workflows/missionqueue-runner.md',
  '.agent/workflows/missionqueue-task-contract.md',
  '.agent/workflows/missionqueue-validation-contract.md',
  '.context/coding_style.md',
  '.context/missionqueue_agent.md',
  '.context/system_prompt.md',
  'prompts/autopilot-task-runner.md',
  'prompts/governed-task-runner.md',
  'prompts/queue-maintainer.md',
  'prompts/repository-inspector.md',
  'prompts/validation-fixer.md'
];

function initQueue() {
  console.log('================================================================================');
  console.log('🚀 INITIALIZING MISSIONQUEUE STRUCTURE');
  console.log('================================================================================');

  // 1. Create target directories
  DIRECTORIES.forEach(dir => {
    const targetDir = path.join(targetRoot, dir);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
      console.log(`[Created] Directory: ${dir}`);
    } else {
      console.log(`[Skipped] Directory already exists: ${dir}`);
    }
  });

  console.log('--------------------------------------------------------------------------------');

  // 2. Copy starter files
  FILES_TO_COPY.forEach(file => {
    const sourcePath = path.join(packageRoot, file);
    const targetPath = path.join(targetRoot, file);

    // Skip if target file already exists
    if (fs.existsSync(targetPath)) {
      console.log(`[Skipped] File already exists: ${file}`);
      return;
    }

    // Copy from source if source exists and is not target
    if (fs.existsSync(sourcePath)) {
      if (sourcePath === targetPath) {
        console.log(`[Skipped] File is source itself: ${file}`);
        return;
      }
      try {
        fs.copyFileSync(sourcePath, targetPath);
        console.log(`[Created] File initialized: ${file}`);
      } catch (err) {
        console.error(`[Error] Failed to copy file ${file}: ${err.message}`);
      }
    } else {
      // Fallback creations for logs/essential configs if source is missing
      try {
        if (file.endsWith('.yaml')) {
          const defaultYamlContent = file.includes('completed')
            ? 'completed_tasks: []\n'
            : file.includes('failed')
              ? 'failed_tasks: []\n'
              : '# Mission Queue Default\nversion: 1\nactive_mode: governed\ncurrent_index: 0\ntasks: []\n';
          fs.writeFileSync(targetPath, defaultYamlContent, 'utf8');
          console.log(`[Created] File initialized with defaults: ${file}`);
        } else {
          console.log(`[Warning] Source file missing: ${file}`);
        }
      } catch (err) {
        console.error(`[Error] Failed to create file ${file}: ${err.message}`);
      }
    }
  });

  console.log('================================================================================');
  console.log('✅ Initialization complete.');
  console.log('================================================================================');
}

initQueue();
