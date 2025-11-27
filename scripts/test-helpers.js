const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

const testResult = (testName, success, details = '') => {
  const status = success ? '✅ PASS' : '❌ FAIL';
  const color = success ? 'green' : 'red';
  log(`${status} ${testName}`, color);
  if (details) log(`   ${details}`, 'yellow');
};

// Global authentication token storage
let authToken = null;

const makeRequest = async (method, endpoint, data = null, expectedStatus = 200, useAuth = false) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (useAuth && authToken) {
      config.headers['Authorization'] = `Bearer ${authToken}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: response.status === expectedStatus, data: response.data, status: response.status };
  } catch (error) {
    if (error.response) {
      return { success: error.response.status === expectedStatus, data: error.response.data, status: error.response.status };
    }
    return { success: false, data: error.message, status: 0 };
  }
};

const getAuth = async () => {
  if (authToken) {
    return authToken;
  }
  
  log('\n🔐 Authenticating with backend...', 'yellow');

  try {
    const loginResponse = await axios({
      method: 'POST',
      url: `${BASE_URL}/api/auth/login`,
      data: {
        login_id: "F001",
        password: "faculty123"
      },
      headers: { 'Content-Type': 'application/json' }
    });

    if (loginResponse.data.success && loginResponse.data.token) {
      authToken = loginResponse.data.token;
      log('✅ Authentication successful!', 'green');
      return authToken;
    } else {
      log('❌ Authentication failed', 'red');
      log(`Error: ${loginResponse.data.message || 'Unknown error'}`, 'red');
      return null;
    }
  } catch (error) {
    log(`❌ Authentication error: ${error.message}`, 'red');
    return null;
  }
};

const setAuthToken = (token) => {
  authToken = token;
};

module.exports = {
  log,
  testResult,
  makeRequest,
  getAuth,
  setAuthToken
};
