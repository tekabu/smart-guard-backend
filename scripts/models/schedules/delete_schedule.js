const axios = require('axios');
require('dotenv').config();
const { log, getAuth } = require('../../test-helpers');

const BASE_URL = 'http://localhost:3001';

const deleteSchedule = async (scheduleId) => {
  log('\n🗑️ Deleting schedule...', 'yellow');
  const token = await getAuth();

  if (!token) {
    log('❌ Cannot delete schedule without authentication.', 'red');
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
        log('❌ No schedules found to delete.', 'red');
        return;
      }
    } catch (error) {
      log(`❌ Error fetching schedules to identify one to delete: ${error.message}`, 'red');
      return;
    }
  }

  try {
    const method = 'DELETE';
    const url = `${BASE_URL}/api/schedules/${scheduleId}`;
    log(`ʜ️ Making API call: ${method} ${url}`, 'cyan');

    const response = await axios({
      method,
      url,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.data.success) {
      log('✅ Schedule deleted successfully!', 'green');
      log(`Schedule ID: ${scheduleId}`, 'green');
      return true;
    } else {
      log('❌ Failed to delete schedule.', 'red');
      log(`Error: ${response.data.message || 'Unknown error'}`, 'red');
    }
  } catch (error) {
    log(`❌ Error deleting schedule: ${error.message}`, 'red');
    if (error.response) {
      log(`Status: ${error.response.status}`, 'red');
      log(`Response: ${JSON.stringify(error.response.data, null, 2)}`, 'red');
    }
  }
};

// Run if called directly
if (require.main === module) {
  // We'll try to get the first schedule and delete it
  deleteSchedule();
}

module.exports = { deleteSchedule };