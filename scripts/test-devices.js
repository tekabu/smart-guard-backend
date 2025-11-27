const { log, testResult, makeRequest, getAuth } = require('./test-helpers');
const { generateTestDevice } = require('./test-data-generator');

const runDeviceTests = async () => {
  log('\n\ud83e\udd7c Device Tests (Protected Endpoints)', 'blue');
  let passedTests = 0;
  let totalTests = 0;
  let deviceId;

  await getAuth();

  // Test data
  const testDevice = generateTestDevice(1);
  const updatedDeviceData = { name: 'Updated Test Device' };

  // Create Device (Positive)
  totalTests++;
  const createDevice = await makeRequest('POST', '/api/devices', testDevice, 201, true);
  if (createDevice.status === 400 && createDevice.data.message.includes('already exists')) {
    testResult('Create Device (Positive)', true, 'Device already exists (expected on 2nd run)');
    passedTests++;
    const device = await makeRequest('GET', `/api/devices/device-id/${testDevice.device_id}`, null, 200, true);
    deviceId = device.data.data._id;
  } else {
    testResult('Create Device (Positive)', createDevice.success, createDevice.data.message);
    if (createDevice.success) {
      passedTests++;
      deviceId = createDevice.data.data._id;
    }
  }

  // Create Device (Duplicate)
  totalTests++;
  const duplicateDevice = await makeRequest('POST', '/api/devices', testDevice, 400, true);
  testResult('Create Device (Duplicate)', duplicateDevice.success, duplicateDevice.data.message);
  if (duplicateDevice.success) passedTests++;
  
  // Create Device (Missing device_id)
  totalTests++;
  const { device_id, ...missingIdDevice } = testDevice;
  const missingId = await makeRequest('POST', '/api/devices', missingIdDevice, 400, true);
  testResult('Create Device (Missing device_id)', missingId.success, missingId.data.message);
  if (missingId.success) passedTests++;

  // Read All Devices
  totalTests++;
  const getAllDevices = await makeRequest('GET', '/api/devices', null, 200, true);
  testResult('Get All Devices', getAllDevices.success);
  if (getAllDevices.success) passedTests++;

  // Read One Device (Positive)
  if (deviceId) {
    totalTests++;
    const getDevice = await makeRequest('GET', `/api/devices/${deviceId}`, null, 200, true);
    testResult('Get One Device (Positive)', getDevice.success);
    if (getDevice.success) passedTests++;
  }

  // Read One Device (Not Exists)
  totalTests++;
  const getNonExistentDevice = await makeRequest('GET', '/api/devices/60f7eabc1234567890abcdef', null, 404, true);
  testResult('Get One Device (Not Exists)', getNonExistentDevice.success);
  if (getNonExistentDevice.success) passedTests++;

  // Update Device (Positive)
  if (deviceId) {
    totalTests++;
    const updateDevice = await makeRequest('PUT', `/api/devices/${deviceId}`, updatedDeviceData, 200, true);
    testResult('Update Device (Positive)', updateDevice.success, updateDevice.data.message);
    if (updateDevice.success) passedTests++;
  }

  // Update Device (Not Exists)
  totalTests++;
  const updateNonExistentDevice = await makeRequest('PUT', '/api/devices/60f7eabc1234567890abcdef', updatedDeviceData, 404, true);
  testResult('Update Device (Not Exists)', updateNonExistentDevice.success, updateNonExistentDevice.data.message);
  if (updateNonExistentDevice.success) passedTests++;

  // Delete Device (Negative - No Permission)
  if (deviceId) {
    totalTests++;
    const deleteDevice = await makeRequest('DELETE', `/api/devices/${deviceId}`, null, 403, true);
    testResult('Delete Device (Negative - No Permission)', deleteDevice.success, deleteDevice.data.message);
    if (deleteDevice.success) passedTests++;
  }

  // Delete Device (Not Exists)
  totalTests++;
  const deleteNonExistentDevice = await makeRequest('DELETE', '/api/devices/60f7eabc1234567890abcdef', null, 403, true);
  testResult('Delete Device (Not Exists)', deleteNonExistentDevice.success, deleteNonExistentDevice.data.message);
  if (deleteNonExistentDevice.success) passedTests++;

  log(`\n\ud83e\udd7c Device Tests Summary: ${passedTests}/${totalTests} tests passed`,
    passedTests === totalTests ? 'green' : 'yellow');

  return passedTests === totalTests;
};

// Run if called directly
if (require.main === module) {
  runDeviceTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { runDeviceTests };
