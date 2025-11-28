const axios = require('axios');
require('dotenv').config();
const { log, getAuth } = require('../../test-helpers');

const BASE_URL = 'http://localhost:3001';

const getSchedules = async () => {
  log('\n📅 Fetching schedules...', 'yellow');
  const token = await getAuth();

  if (!token) {
    log('❌ Cannot fetch schedules without authentication.', 'red');
    return;
  }

  try {
    const method = 'GET';
    const url = `${BASE_URL}/api/schedules`;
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
      log('✅ Schedules fetched successfully!', 'green');
      console.log(JSON.stringify(response.data.data, null, 2));
    } else {
      log('❌ Failed to fetch schedules.', 'red');
      log(`Error: ${response.data.message || 'Unknown error'}`, 'red');
    }
  } catch (error) {
    log(`❌ Error fetching schedules: ${error.message}`, 'red');
  }
};

getSchedules();