import fs from 'fs';
import path from 'path';
import YAML from 'yaml';

function getAllYamlFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getAllYamlFiles(filePath, fileList);
    } else if (filePath.endsWith('.yaml') || filePath.endsWith('.yml')) {
      fileList.push(filePath);
    }
  });
  return fileList;
}

function validateAllYaml() {
  const searchDirs = ['.agent/queue', 'examples'];
  console.log(`Auditing all YAML files under: ${searchDirs.join(', ')}`);

  const yamlFiles = [];
  searchDirs.forEach(dir => {
    getAllYamlFiles(path.resolve(dir), yamlFiles);
  });

  if (yamlFiles.length === 0) {
    console.log('No YAML files found to validate.');
    process.exit(0);
  }

  let failedCount = 0;

  yamlFiles.forEach(filePath => {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      YAML.parse(content);
      console.log(`  - [PASS] ${path.relative(process.cwd(), filePath)}`);
    } catch (err) {
      console.error(`  - [FAIL] ${path.relative(process.cwd(), filePath)}: ${err.message}`);
      failedCount++;
    }
  });

  if (failedCount > 0) {
    console.error(`\n❌ YAML syntax audit failed: ${failedCount} file(s) had syntax errors.`);
    process.exit(1);
  }

  console.log('\n✅ All YAML files successfully passed syntax validation.');
}

validateAllYaml();
