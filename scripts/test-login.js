const { log, testResult, makeRequest, setAuthToken } = require('./test-helpers');

const runLoginTests = async () => {
  log('\n\ud83d\udc69 Authentication Tests', 'blue');
  let passedTests = 0;
  let totalTests = 0;

  // Positive: Faculty login
  totalTests++;
  const facultyLogin = await makeRequest('POST', '/api/auth/login', {
    login_id: 'F001',
    password: 'faculty123'
  });
  testResult('Faculty Login (Positive)', facultyLogin.success, facultyLogin.data.message);
  if (facultyLogin.success) {
    passedTests++;
    if (facultyLogin.data.token) {
      setAuthToken(facultyLogin.data.token); // Store token for subsequent tests
    }
  }

  // Negative: Invalid login ID
  totalTests++;
  const invalidLogin = await makeRequest('POST', '/api/auth/login', {
    login_id: 'INVALID',
    password: 'wrongpassword'
  }, 401);
  testResult('Invalid Login ID (Negative)', invalidLogin.success, invalidLogin.data.message);
  if (invalidLogin.success) {
    passedTests++;
  }

  // Negative: Invalid password
  totalTests++;
  const invalidPassword = await makeRequest('POST', '/api/auth/login', {
    login_id: 'F001',
    password: 'wrongpassword'
  }, 401);
  testResult('Invalid Password (Negative)', invalidPassword.success, invalidPassword.data.message);
  if (invalidPassword.success) {
    passedTests++;
  }

  // Negative: Missing login_id
  totalTests++;
  const missingLoginId = await makeRequest('POST', '/api/auth/login', {
    password: 'faculty123'
  }, 400);
  testResult('Missing login_id (Negative)', missingLoginId.success, missingLoginId.data.message);
  if (missingLoginId.success) {
    passedTests++;
  }

  // Negative: Missing password
  totalTests++;
  const missingPassword = await makeRequest('POST', '/api/auth/login', {
    login_id: 'F001'
  }, 400);
  testResult('Missing Password (Negative)', missingPassword.success, missingPassword.data.message);
  if (missingPassword.success) {
    passedTests++;
  }
  
  log(`\n\ud83d\udc69 Authentication Summary: ${passedTests}/${totalTests} tests passed`, 
      passedTests === totalTests ? 'green' : 'yellow');

  return passedTests === totalTests;
};

// Run if called directly
if (require.main === module) {
  runLoginTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { runLoginTests };
