const axios = require('axios');
require('dotenv').config();
const { log, getAuth } = require('../../test-helpers');

const BASE_URL = 'http://localhost:3001';

const updateSchedule = async (scheduleId, updateData) => {
  log('\n✏️ Updating schedule...', 'yellow');
  const token = await getAuth();

  if (!token) {
    log('❌ Cannot update schedule without authentication.', 'red');
    return;
  }

  // If no scheduleId provided, get one first
  if (!scheduleId) {
    try {
      const response = await axios({
        method: 'GET',
        url: `${BASE_URL}/api/schedules`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success && response.data.data && response.data.data.length > 0) {
        scheduleId = response.data.data[0]._id;
        log(`Using first schedule ID: ${scheduleId}`, 'cyan');
      } else {
        log('❌ No schedules found to update.', 'red');
        return;
      }
    } catch (error) {
      log(`❌ Error fetching schedules to identify one to update: ${error.message}`, 'red');
      return;
    }
  }

  try {
    // Default update data if none provided
    const defaultUpdateData = {
      room_id: 'R002',       // Add room ID update
      day: 'Tuesday',
      start_time: '11:00',
      end_time: '12:30'
    };

    const dataToUpdate = updateData || defaultUpdateData;

    const method = 'PUT';
    const url = `${BASE_URL}/api/schedules/${scheduleId}`;
    log(`ʜ️ Making API call: ${method} ${url}`, 'cyan');
    log(`Sending data: ${JSON.stringify(dataToUpdate, null, 2)}`, 'blue');

    const response = await axios({
      method,
      url,
      data: dataToUpdate,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.data.success) {
      log('✅ Schedule updated successfully!', 'green');
      console.log(JSON.stringify(response.data.data, null, 2));
      return response.data.data;
    } else {
      log('❌ Failed to update schedule.', 'red');
      log(`Error: ${response.data.message || 'Unknown error'}`, 'red');
    }
  } catch (error) {
    log(`❌ Error updating schedule: ${error.message}`, 'red');
    if (error.response) {
      log(`Status: ${error.response.status}`, 'red');
      log(`Response: ${JSON.stringify(error.response.data, null, 2)}`, 'red');
    }
  }
};

// Run if called directly
if (require.main === module) {
  // We'll try to get the first schedule and update it
  updateSchedule();
}

module.exports = { updateSchedule };