import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yaml';
import { validateQueue } from './lib/queue-utils.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageRoot = path.resolve(__dirname, '..');
const targetRoot = process.cwd();

function useTemplate() {
  const args = process.argv.slice(2);
  const templateName = args.find(a => !a.startsWith('--'));
  const force = args.includes('--force');

  if (!templateName) {
    console.error('❌ Error: Missing template name.');
    console.error('Usage: npm run mq -- use-template <template_name> [--force]');
    process.exit(1);
  }

  const templateDir = path.join(packageRoot, 'templates', templateName);
  const sourceQueuePath = path.join(templateDir, 'queue.yaml');

  if (!fs.existsSync(sourceQueuePath)) {
    console.error(`❌ Error: Template "${templateName}" does not exist.`);
    process.exit(1);
  }

  const targetQueueDir = path.join(targetRoot, '.agent/queue');
  const targetQueuePath = path.join(targetQueueDir, 'queue.yaml');

  // Create directory if missing
  if (!fs.existsSync(targetQueueDir)) {
    fs.mkdirSync(targetQueueDir, { recursive: true });
    console.log(`[Created] Directory: .agent/queue`);
  }

  if (fs.existsSync(targetQueuePath)) {
    if (!force) {
      console.error(`❌ Error: Active queue config already exists at .agent/queue/queue.yaml.`);
      console.error('Use --force to overwrite. WARNING: This will discard your current queue tasks!');
      process.exit(1);
    } else {
      console.warn('\n⚠️  WARNING: Overwriting existing active queue configuration (using --force)!');
    }
  }

  // Copy template
  try {
    fs.copyFileSync(sourceQueuePath, targetQueuePath);
    if (fs.existsSync(targetQueuePath) && force) {
      console.log(`[Overwritten] Initialized active queue from template: ${templateName}`);
    } else {
      console.log(`[Created] Initialized active queue from template: ${templateName}`);
    }
  } catch (err) {
    console.error(`❌ Error: Failed to copy template file: ${err.message}`);
    process.exit(1);
  }

  // Validate the queue automatically
  try {
    const content = fs.readFileSync(targetQueuePath, 'utf8');
    const parsed = YAML.parse(content);
    const errors = validateQueue(parsed);
    if (errors.length > 0) {
      console.error('❌ Schema Validation Failed for the copied template:');
      errors.forEach(err => console.error(`  - ${err}`));
      process.exit(1);
    } else {
      console.log('✅ Validation Succeeded: Copied template queue is correct and valid.');
    }
  } catch (err) {
    console.error(`❌ Error validating copied template: ${err.message}`);
    process.exit(1);
  }
}

useTemplate();
