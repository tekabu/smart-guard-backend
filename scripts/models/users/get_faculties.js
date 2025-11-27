const axios = require('axios');
require('dotenv').config();
const { log, getAuth, setAuthToken } = require('../../test-helpers');

const BASE_URL = 'http://localhost:3001';

const getFaculties = async () => {
  log('\n👨‍🏫 Fetching faculties...', 'yellow');
  const token = await getAuth();

  if (!token) {
    log('❌ Cannot fetch faculties without authentication.', 'red');
    return;
  }

  try {
    const method = 'GET';
    const url = `${BASE_URL}/api/users?role=faculty`;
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
      log('✅ Faculties fetched successfully!', 'green');
      console.log(JSON.stringify(response.data.data, null, 2));
    } else {
      log('❌ Failed to fetch faculties.', 'red');
      log(`Error: ${response.data.message || 'Unknown error'}`, 'red');
    }
  } catch (error) {
    log(`❌ Error fetching faculties: ${error.message}`, 'red');
  }
};


getFaculties();
