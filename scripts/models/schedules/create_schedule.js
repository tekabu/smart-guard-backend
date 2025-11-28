const axios = require('axios');
require('dotenv').config();
const { log, getAuth } = require('../../test-helpers');

const BASE_URL = 'http://localhost:3001';

const createSchedule = async () => {
  log('\n➕ Creating a new schedule...', 'yellow');
  const token = await getAuth();

  if (!token) {
    log('❌ Cannot create schedule without authentication.', 'red');
    return;
  }

  try {
    // Sample schedule data
    const newSchedule = {
      subject_id: 'SUB001',  // Replace with actual subject ID
      faculty_id: 'F001',    // Replace with actual faculty ID
      room_id: 'R001',       // Add room ID
      day: 'Monday',
      start_time: '09:00',
      end_time: '10:30'
    };

    const method = 'POST';
    const url = `${BASE_URL}/api/schedules`;
    log(`ʜ️ Making API call: ${method} ${url}`, 'cyan');
    log(`Sending data: ${JSON.stringify(newSchedule, null, 2)}`, 'blue');

    const response = await axios({
      method,
      url,
      data: newSchedule,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.data.success) {
      log('✅ Schedule created successfully!', 'green');
      console.log(JSON.stringify(response.data.data, null, 2));
      return response.data.data;
    } else {
      log('❌ Failed to create schedule.', 'red');
      log(`Error: ${response.data.message || 'Unknown error'}`, 'red');
    }
  } catch (error) {
    log(`❌ Error creating schedule: ${error.message}`, 'red');
    if (error.response) {
      log(`Status: ${error.response.status}`, 'red');
      log(`Response: ${JSON.stringify(error.response.data, null, 2)}`, 'red');
    }
  }
};

// Run if called directly
if (require.main === module) {
  createSchedule();
}

module.exports = { createSchedule };