import fs from 'fs';
import path from 'path';
import { loadYamlFile, validateQueue } from './lib/queue-utils.mjs';

function validateExamples() {
  const examplesDir = path.resolve('examples');
  console.log(`Auditing all examples in: ${examplesDir}`);

  if (!fs.existsSync(examplesDir)) {
    console.error(`Error: Examples directory not found at ${examplesDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(examplesDir).filter(f => f.endsWith('.yaml') || f.endsWith('.yml'));

  if (files.length === 0) {
    console.log('No example files found to validate.');
    process.exit(0);
  }

  let failedCount = 0;

  files.forEach(file => {
    const filePath = path.join(examplesDir, file);
    try {
      const data = loadYamlFile(filePath);
      const errors = validateQueue(data);

      if (errors.length > 0) {
        console.error(`  - [FAIL] ${file}:`);
        errors.forEach(err => console.error(`    - ${err}`));
        failedCount++;
      } else {
        console.log(`  - [PASS] ${file}`);
      }
    } catch (err) {
      console.error(`  - [FAIL] ${file}: Failed to read/parse: ${err.message}`);
      failedCount++;
    }
  });

  if (failedCount > 0) {
    console.error(`\n❌ Example queue validation failed: ${failedCount} file(s) had errors.`);
    process.exit(1);
  }

  console.log('\n✅ All example files successfully passed structure validation.');
}

validateExamples();
