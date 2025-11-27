const { log, testResult, makeRequest } = require('./test-helpers');

const runHealthTests = async () => {
  log('\n📊 Health Check Tests', 'blue');
  let passedTests = 0;
  let totalTests = 0;

  // Test valid health check endpoint
  totalTests++;
  const healthCheck = await makeRequest('GET', '/api/health');
  const healthCheckSuccess = healthCheck.success && healthCheck.data.status === 'OK';
  testResult('API Health Check', healthCheckSuccess);
  if (healthCheckSuccess) {
    passedTests++;
  }

  // Test invalid API endpoint
  totalTests++;
  const invalidEndpoint = await makeRequest('GET', '/api/invalid-endpoint', null, 404);
  testResult('Invalid API Endpoint', invalidEndpoint.success);
  if (invalidEndpoint.success) {
    passedTests++;
  }
  
  log(`\n📊 Health Check Summary: ${passedTests}/${totalTests} tests passed`,
      passedTests === totalTests ? 'green' : 'yellow');

  return passedTests === totalTests;
};

// Run if called directly
if (require.main === module) {
  runHealthTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { runHealthTests };
