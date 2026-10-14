/**
 * upload_tester.js - Root runner for Full End-to-End System Test
 */
const { runE2ETest } = require('./backend/upload_tester');

if (require.main === module) {
  runE2ETest();
}

module.exports = { runE2ETest };
