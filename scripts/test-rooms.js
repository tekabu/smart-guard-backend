const { log, testResult, makeRequest, getAuth } = require('./test-helpers');
const { generateTestDevice, generateTestRoom } = require('./test-data-generator');

const runRoomTests = async () => {
  log('\n🏠 Room Tests (Protected Endpoints)', 'blue');
  let passedTests = 0;
  let totalTests = 0;
  let testDevice;
  let roomId;

  await getAuth();

  // Setup: Create a device to associate with the room
  const deviceData = generateTestDevice(10); // Use a unique index
  const createDeviceForRoom = await makeRequest('POST', '/api/devices', deviceData, 201, true);
  if (createDeviceForRoom.status === 400 && createDeviceForRoom.data.message.includes('already exists')) {
      const device = await makeRequest('GET', `/api/devices/device-id/${deviceData.device_id}`, null, 200, true);
      testDevice = device.data.data;
  } else {
    testDevice = createDeviceForRoom.data.data;
  }
  
  const testRoom = generateTestRoom(testDevice.device_id, 1);
  const updatedRoomData = { device_id: testDevice.device_id }; // Update doesn't change much for rooms

  // Create Room (Positive)
  totalTests++;
  const createRoom = await makeRequest('POST', '/api/rooms', testRoom, 201, true);
   if (createRoom.status === 400 && createRoom.data.message.includes('already exists')) {
    testResult('Create Room (Positive)', true, 'Room already exists (expected on 2nd run)');
    passedTests++;
    const room = await makeRequest('GET', `/api/rooms/room-number/${testRoom.room_number}`, null, 200, true);
    roomId = room.data.data._id;
  } else {
    testResult('Create Room (Positive)', createRoom.success, createRoom.data.message);
    if (createRoom.success) {
      passedTests++;
      roomId = createRoom.data.data._id;
    }
  }

  // Create Room (Duplicate)
  totalTests++;
  const duplicateRoom = await makeRequest('POST', '/api/rooms', testRoom, 400, true);
  testResult('Create Room (Duplicate)', duplicateRoom.success, duplicateRoom.data.message);
  if (duplicateRoom.success) passedTests++;
  
  // Create Room (Missing room_number)
  totalTests++;
  const { room_number, ...missingRoomNumber } = testRoom;
  const missingRn = await makeRequest('POST', '/api/rooms', missingRoomNumber, 400, true);
  testResult('Create Room (Missing room_number)', missingRn.success, missingRn.data.message);
  if (missingRn.success) passedTests++;
  
  // Create Room (Invalid device_id)
  totalTests++;
  const invalidDeviceRoom = { ...testRoom, room_number: 'TEST102', device_id: 'NONEXISTENT' };
  const invalidDevice = await makeRequest('POST', '/api/rooms', invalidDeviceRoom, 400, true);
  testResult('Create Room (Invalid device_id)', invalidDevice.success, invalidDevice.data.message);
  if (invalidDevice.success) passedTests++;

  // Read All Rooms
  totalTests++;
  const getAllRooms = await makeRequest('GET', '/api/rooms', null, 200, true);
  testResult('Get All Rooms', getAllRooms.success);
  if (getAllRooms.success) passedTests++;

  // Read One Room (Positive)
  if (roomId) {
    totalTests++;
    const getRoom = await makeRequest('GET', `/api/rooms/${roomId}`, null, 200, true);
    testResult('Get One Room (Positive)', getRoom.success);
    if (getRoom.success) passedTests++;
  }

  // Read One Room (Not Exists)
  totalTests++;
  const getNonExistentRoom = await makeRequest('GET', '/api/rooms/60f7eabc1234567890abcdef', null, 404, true);
  testResult('Get One Room (Not Exists)', getNonExistentRoom.success);
  if (getNonExistentRoom.success) passedTests++;

  // Update Room (Positive)
  if (roomId) {
    totalTests++;
    const updateRoom = await makeRequest('PUT', `/api/rooms/${roomId}`, updatedRoomData, 200, true);
    testResult('Update Room (Positive)', updateRoom.success, updateRoom.data.message);
    if (updateRoom.success) passedTests++;
  }

  // Update Room (Not Exists)
  totalTests++;
  const updateNonExistentRoom = await makeRequest('PUT', '/api/rooms/60f7eabc1234567890abcdef', updatedRoomData, 404, true);
  testResult('Update Room (Not Exists)', updateNonExistentRoom.success, updateNonExistentRoom.data.message);
  if (updateNonExistentRoom.success) passedTests++;

  // Delete Room (Negative - No Permission)
  if (roomId) {
    totalTests++;
    const deleteRoom = await makeRequest('DELETE', `/api/rooms/${roomId}`, null, 403, true);
    testResult('Delete Room (Negative - No Permission)', deleteRoom.success, deleteRoom.data.message);
    if (deleteRoom.success) passedTests++;
  }

  // Delete Room (Not Exists)
  totalTests++;
  const deleteNonExistentRoom = await makeRequest('DELETE', '/api/rooms/60f7eabc1234567890abcdef', null, 403, true);
  testResult('Delete Room (Not Exists)', deleteNonExistentRoom.success, deleteNonExistentRoom.data.message);
  if (deleteNonExistentRoom.success) passedTests++;

  // Cleanup: Attempt to delete the device created for the test (should fail)
  if (testDevice) {
    await makeRequest('DELETE', `/api/devices/${testDevice._id}`, null, 403, true);
  }

  log(`
🏠 Room Tests Summary: ${passedTests}/${totalTests} tests passed`,
    passedTests === totalTests ? 'green' : 'yellow');

  return passedTests === totalTests;
};

// Run if called directly
if (require.main === module) {
  runRoomTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { runRoomTests };
