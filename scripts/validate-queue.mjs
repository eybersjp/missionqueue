import { loadQueue, validateQueue, QUEUE_PATH } from './lib/queue-utils.mjs';

function runValidation() {
  console.log(`Validating queue configuration file at: ${QUEUE_PATH}`);

  let queueData;
  try {
    queueData = loadQueue();
  } catch (err) {
    console.error(`Error loading queue: ${err.message}`);
    process.exit(1);
  }

  const errors = validateQueue(queueData);

  if (errors.length > 0) {
    console.error('\n❌ Queue Validation Failed:');
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  console.log('\n✅ Queue Validation Succeeded: Configuration is correct and valid.');
}

runValidation();
