const axios = require('axios');
const { generateTestDevice } = require('./test-data-generator');

const BASE_URL = 'http://localhost:3001';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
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

// Test helper
const makeRequest = async (method, endpoint, data = null, expectedStatus = 200, useAuth = false) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // Add authorization header if token exists and auth is requested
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

// Function to login and get token
const getAuth = async () => {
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
      log(`📝 Token: ${authToken.substring(0, 50)}...`, 'yellow');
      return true;
    } else {
      log('❌ Authentication failed', 'red');
      log(`Error: ${loginResponse.data.message || 'Unknown error'}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Authentication error: ${error.message}`, 'red');
    return false;
  }
};

// Test functions
const runTests = async () => {
  log('\n🚀 Starting API Tests\n', 'blue');

  let passedTests = 0;
  let totalTests = 0;

  // Health Check Tests
  log('📊 Health Check Tests', 'blue');
  totalTests++;
  const healthCheck = await makeRequest('GET', '/api/health');
  testResult('Health Check', healthCheck.success && healthCheck.data.status === 'OK');
  if (healthCheck.success) passedTests++;

  // Auth Tests
  log('\n🔐 Authentication Tests', 'blue');

  // Positive: Faculty login (should work with proper data)
  totalTests++;
  const facultyLogin = await makeRequest('POST', '/api/auth/login', {
    login_id: 'F001',
    password: 'faculty123'
  });
  testResult('Faculty Login (Positive)', facultyLogin.success, facultyLogin.data.message);
  if (facultyLogin.success) passedTests++;

  // Get authentication token for protected endpoints
  if (facultyLogin.success) {
    // Extract token from login response for this test run
    if (facultyLogin.data.token) {
      authToken = facultyLogin.data.token;
      log('📝 Using faculty token for protected endpoint tests', 'yellow');
    }
  }

  // Negative: Invalid student ID
  totalTests++;
  const invalidStudent = await makeRequest('POST', '/api/auth/login', {
    login_id: '999999999',
    password: 'wrongpassword'
  }, 401);
  testResult('Invalid Student ID (Negative)', invalidStudent.success, invalidStudent.data.message);
  if (invalidStudent.success) passedTests++;

  // Negative: Missing login_id
  totalTests++;
  const missingLoginId = await makeRequest('POST', '/api/auth/login', {
    password: 'student123'
  }, 400);
  testResult('Missing login_id (Negative)', missingLoginId.success, missingLoginId.data.message);
  if (missingLoginId.success) passedTests++;

  // Negative: Missing password
  totalTests++;
  const missingPassword = await makeRequest('POST', '/api/auth/login', {
    login_id: '202312345'
  }, 400);
  testResult('Missing Password (Negative)', missingPassword.success, missingPassword.data.message);
  if (missingPassword.success) passedTests++;

  // Device Tests - these now require authentication
  log('\n🔧 Device Tests (Protected Endpoints)', 'blue');

  // Try to get all devices without auth (should fail)
  if (authToken) {
    totalTests++;
    const getDevices = await makeRequest('GET', '/api/devices');
    // This should fail since we're not using auth
    testResult('Get All Devices (No Auth)', !getDevices.success, `Status: ${getDevices.status}`);
    if (!getDevices.success) passedTests++;

    // Try to get all devices with auth (should pass)
    totalTests++;
    const getDevicesWithAuth = await makeRequest('GET', '/api/devices', null, 200, true);
    testResult('Get All Devices (With Auth)', getDevicesWithAuth.success);
    if (getDevicesWithAuth.success) passedTests++;
  }

  // Try to create device with auth
  if (authToken) {
    totalTests++;
    let createDevice = await makeRequest('POST', '/api/devices', {
      device_id: 'TEST001',
      name: 'Test Device',
      door_open_time_secs: 30
    }, 201, true);

    if (createDevice.status === 400 && createDevice.data.message.includes('already exists')) {
      testResult('Create Device (With Auth)', true, 'Device already exists (expected on 2nd run)');
      passedTests++;
      // Re-fetch the device to get its ID for subsequent tests
      createDevice = await makeRequest('GET', '/api/devices/device-id/TEST001', null, 200, true);
    } else {
      testResult('Create Device (With Auth)', createDevice.success, createDevice.data.message);
      if (createDevice.success) passedTests++;
    }

    let deviceId = null;
    if (createDevice.success && createDevice.data.data) {
      deviceId = createDevice.data.data._id;

      // Test other device operations with auth
      // Positive: Get device by ID
      totalTests++;
      const getDeviceById = await makeRequest('GET', `/api/devices/${deviceId}`, null, 200, true);
      testResult('Get Device by ID (With Auth)', getDeviceById.success);
      if (getDeviceById.success) passedTests++;

      // Positive: Update device
      totalTests++;
      const updateDevice = await makeRequest('PUT', `/api/devices/${deviceId}`, {
        name: 'Updated Test Device'
      }, 200, true);
      testResult('Update Device (With Auth)', updateDevice.success, updateDevice.data.message);
      if (updateDevice.success) passedTests++;

      // Negative: Delete device (should fail for faculty role)
      totalTests++;
      const deleteDevice = await makeRequest('DELETE', `/api/devices/${deviceId}`, null, 403, true);
      testResult('Delete Device (With Auth)', deleteDevice.success, deleteDevice.data.message);
      if (deleteDevice.success) passedTests++;
    }

    // Negative: Duplicate device_id
    totalTests++;
    const duplicateDevice = await makeRequest('POST', '/api/devices', {
      device_id: 'TEST001',
      name: 'Duplicate Device'
    }, 400, true);
    testResult('Duplicate Device ID (With Auth)', duplicateDevice.success, duplicateDevice.data.message);
    if (duplicateDevice.success) passedTests++;

    // Negative: Missing device_id
    totalTests++;
    const missingDeviceId = await makeRequest('POST', '/api/devices', {
      name: 'No ID Device'
    }, 400, true);
    testResult('Missing device_id (With Auth)', missingDeviceId.success, missingDeviceId.data.message);
    if (missingDeviceId.success) passedTests++;
  }

  // Room Tests - these now require authentication
  log('\n🏠 Room Tests (Protected Endpoints)', 'blue');

  if (authToken) {
    // Try to get all rooms without auth (should fail)
    totalTests++;
    const getRooms = await makeRequest('GET', '/api/rooms');
    // This should fail since we're not using auth
    testResult('Get All Rooms (No Auth)', !getRooms.success, `Status: ${getRooms.status}`);
    if (!getRooms.success) passedTests++;

    // Try to get all rooms with auth (should pass)
    totalTests++;
    const getRoomsWithAuth = await makeRequest('GET', '/api/rooms', null, 200, true);
    testResult('Get All Rooms (With Auth)', getRoomsWithAuth.success);
    if (getRoomsWithAuth.success) passedTests++;

    // Create a test device with auth first (handle if it exists)
    let testDevice = await makeRequest('POST', '/api/devices', {
      device_id: 'ROOMTEST001',
      name: 'Room Test Device'
    }, 201, true);
    if (testDevice.status === 400 && testDevice.data.message.includes('already exists')) {
        // This is fine, we just need to ensure the device is there for the room test
        testDevice.success = true; 
    }

    // Positive: Create room with auth
    totalTests++;
    let createRoom = await makeRequest('POST', '/api/rooms', {
      room_number: 'TEST101',
      device_id: 'ROOMTEST001'
    }, 201, true);
    
    if (createRoom.status === 400 && createRoom.data.message.includes('already exists')) {
        testResult('Create Room (With Auth)', true, 'Room already exists (expected on 2nd run)');
        passedTests++;
        // Re-fetch the room to get its ID for subsequent tests
        createRoom = await makeRequest('GET', '/api/rooms/room-number/TEST101', null, 200, true);
    } else {
        testResult('Create Room (With Auth)', createRoom.success, createRoom.data.message);
        if (createRoom.success) passedTests++;
    }

    let roomId = null;
    if (createRoom.success && createRoom.data.data) {
      roomId = createRoom.data.data._id;

      // Negative: Duplicate room_number with auth
      totalTests++;
      const duplicateRoom = await makeRequest('POST', '/api/rooms', {
        room_number: 'TEST101',
        device_id: 'ROOMTEST001'
      }, 400, true);
      testResult('Duplicate Room Number (With Auth)', duplicateRoom.success, duplicateRoom.data.message);
      if (duplicateRoom.success) passedTests++;

      // Negative: Non-existent device_id with auth
      totalTests++;
      const invalidDevice = await makeRequest('POST', '/api/rooms', {
        room_number: 'TEST102',
        device_id: 'NONEXISTENT'
      }, 400, true);
      testResult('Invalid Device ID (With Auth)', invalidDevice.success, invalidDevice.data.message);
      if (invalidDevice.success) passedTests++;

      // Positive: Get room by room_number with auth
      totalTests++;
      const getRoomByNumber = await makeRequest('GET', '/api/rooms/room-number/TEST101', null, 200, true);
      testResult('Get Room by Number (With Auth)', getRoomByNumber.success);
      if (getRoomByNumber.success) passedTests++;

      // Cleanup test data
      if (roomId) {
        await makeRequest('DELETE', `/api/rooms/${roomId}`, null, 200, true);
      }
    }

    // Clean up device
    await makeRequest('DELETE', '/api/devices/device-id/ROOMTEST001', null, 200, true);
  }

  // Test Hash Password
  log('\n🔐 Password Hash Tests', 'blue');
  totalTests++;
  const hashPassword = await makeRequest('POST', '/api/test/hash-password', {
    password: 'test123'
  });
  testResult('Hash Password', hashPassword.success && hashPassword.data.hash);
  if (hashPassword.success) passedTests++;

  // Basic Duplicate Prevention Tests
  log('\n🚫 Basic Duplicate Prevention Tests', 'blue');

  if (authToken) {
    // Generate test device data using faker
    const testDeviceData = generateTestDevice(1);

    // Test duplicate device_id prevention with auth
    totalTests++;
    // First, ensure the device exists (either by creating it or acknowledging it's already there)
    const testDevice = await makeRequest('POST', '/api/devices', testDeviceData, 201, true);

    if (testDevice.success || (testDevice.status === 400 && testDevice.data.message.includes('already exists'))) {
      // Now, attempt to create it again to test duplicate prevention
      const duplicateTest = await makeRequest('POST', '/api/devices', testDeviceData, 400, true);
      testResult('Basic Duplicate Device Prevention (With Auth)', duplicateTest.success, duplicateTest.data.message);
      if (duplicateTest.success) passedTests++;

      // Cleanup using generated device ID (this will fail, but that's a known issue)
      await makeRequest('DELETE', `/api/devices/device-id/${testDeviceData.device_id}`, null, 200, true);
    } else {
      // This block should now only be hit if there's an unexpected server error
      testResult('Basic Duplicate Device Prevention (With Auth)', false, `Could not ensure initial test device existed. Status: ${testDevice.status}, Msg: ${testDevice.data.message}`);
    }
  }

  // Results Summary
  log('\n📈 Test Results Summary', 'blue');
  log(`Total Tests: ${totalTests}`);
  log(`Passed: ${passedTests}`, 'green');
  log(`Failed: ${totalTests - passedTests}`, 'red');
  log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`, 
      passedTests === totalTests ? 'green' : 'yellow');

  if (passedTests === totalTests) {
    log('\n🎉 All tests passed!', 'green');
  } else {
    log('\n⚠️  Some tests failed. Check the output above.', 'yellow');
  }

  return passedTests === totalTests;
};

// Run if called directly
if (require.main === module) {
  runTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { runTests };