import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yaml';
import { validateQueue } from './lib/queue-utils.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageRoot = path.resolve(__dirname, '..');

const PRIVATE_WORDS = [
  'SS' + 'TECH',
  'Helios' + 'OS',
  'So' + 'lar',
  'Legal ' + 'Matters',
  'C:' + '\\Users',
  'antigravity ' + 'brain',
  'private ' + 'project',
  'sc' + 'ratch',
  'file:' + '///'
];

function validateTemplates() {
  console.log('================================================================================');
  console.log('🔍 AUDITING PROJECT TEMPLATE PACKS');
  console.log('================================================================================');

  const templatesDir = path.join(packageRoot, 'templates');
  if (!fs.existsSync(templatesDir)) {
    console.error('❌ Error: templates directory does not exist.');
    process.exit(1);
  }

  let criticalFailure = false;
  const folders = fs.readdirSync(templatesDir);

  folders.forEach(folder => {
    const templatePath = path.join(templatesDir, folder);
    const stat = fs.statSync(templatePath);
    if (!stat.isDirectory()) return;

    console.log(`Auditing template pack: "${folder}"`);

    // 1. Check README.md exists
    const readmePath = path.join(templatePath, 'README.md');
    if (!fs.existsSync(readmePath)) {
      console.error(`  - [FAIL] Missing README.md in templates/${folder}`);
      criticalFailure = true;
    } else {
      console.log(`  - [PASS] README.md exists`);
      // Scan README.md for private references
      const readmeContent = fs.readFileSync(readmePath, 'utf8');
      PRIVATE_WORDS.forEach(word => {
        if (readmeContent.toLowerCase().includes(word.toLowerCase())) {
          console.error(`  - [FAIL] Private reference "${word}" detected in templates/${folder}/README.md`);
          criticalFailure = true;
        }
      });
    }

    // 2. Check queue.yaml exists
    const queuePath = path.join(templatePath, 'queue.yaml');
    if (!fs.existsSync(queuePath)) {
      console.error(`  - [FAIL] Missing queue.yaml in templates/${folder}`);
      criticalFailure = true;
    } else {
      console.log(`  - [PASS] queue.yaml exists`);
      // Parse and validate
      try {
        const queueContent = fs.readFileSync(queuePath, 'utf8');
        // Scan queue.yaml for private references
        PRIVATE_WORDS.forEach(word => {
          if (queueContent.toLowerCase().includes(word.toLowerCase())) {
            console.error(`  - [FAIL] Private reference "${word}" detected in templates/${folder}/queue.yaml`);
            criticalFailure = true;
          }
        });

        const parsed = YAML.parse(queueContent);
        const schemaErrors = validateQueue(parsed);
        if (schemaErrors.length > 0) {
          console.error(`  - [FAIL] queue.yaml schema validation failed:`);
          schemaErrors.forEach(err => console.error(`    * ${err}`));
          criticalFailure = true;
        } else {
          console.log(`  - [PASS] queue.yaml is schema-valid`);
        }
      } catch (err) {
        console.error(`  - [FAIL] Failed to load/parse queue.yaml: ${err.message}`);
        criticalFailure = true;
      }
    }
    console.log('--------------------------------------------------------------------------------');
  });

  if (criticalFailure) {
    console.error('❌ TEMPLATE COMPLIANCE AUDIT FAILED.');
    process.exit(1);
  } else {
    console.log('✅ All template packs successfully passed syntax and compliance validation.');
    console.log('================================================================================');
  }
}

validateTemplates();
