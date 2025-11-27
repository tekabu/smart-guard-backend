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
let adminAuthToken = null;

const makeRequest = async (method, endpoint, data = null, expectedStatus = 200, useAuth = false, useAdminAuth = false) => {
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

    if (useAdminAuth && adminAuthToken) {
      config.headers['Authorization'] = `Bearer ${adminAuthToken}`;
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
  
  log('\n🔐 Authenticating with backend as faculty...', 'yellow');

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
      log('✅ Faculty Authentication successful!', 'green');
      return authToken;
    } else {
      log('❌ Faculty Authentication failed', 'red');
      log(`Error: ${loginResponse.data.message || 'Unknown error'}`, 'red');
      return null;
    }
  } catch (error) {
    log(`❌ Faculty Authentication error: ${error.message}`, 'red');
    return null;
  }
};

const getAdminAuth = async () => {
  if (adminAuthToken) {
    return adminAuthToken;
  }

  log('\n🔐 Authenticating with backend as admin...', 'yellow');

  try {
    const loginResponse = await axios({
      method: 'POST',
      url: `${BASE_URL}/api/auth/login`,
      data: {
        login_id: 'ADM002',  // Use the newly created admin user that has the faculty_id field
        password: 'admin123'
      },
      headers: { 'Content-Type': 'application/json' }
    });

    if (loginResponse.data.success && loginResponse.data.token) {
      adminAuthToken = loginResponse.data.token;
      log('✅ Admin Authentication successful!', 'green');
      return adminAuthToken;
    } else {
      log('❌ Admin Authentication failed', 'red');
      log(`Error: ${loginResponse.data.message || 'Unknown error'}`, 'red');
      return null;
    }
  } catch (error) {
    log(`❌ Admin Authentication error: ${error.message}`, 'red');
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
  getAdminAuth,
  setAuthToken
};
