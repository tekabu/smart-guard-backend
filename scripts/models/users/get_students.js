const axios = require('axios');
require('dotenv').config();
const { log, getAuth, setAuthToken } = require('../../test-helpers');

const BASE_URL = 'http://localhost:3001';

const getStudents = async () => {
  log('\n👨‍🎓 Fetching students...', 'yellow');
  const token = await getAuth();

  if (!token) {
    log('❌ Cannot fetch students without authentication.', 'red');
    return;
  }

  try {
    const method = 'GET';
    const url = `${BASE_URL}/api/users?role=student`;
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
      log('✅ Students fetched successfully!', 'green');
      console.log(JSON.stringify(response.data.data, null, 2));
    } else {
      log('❌ Failed to fetch students.', 'red');
      log(`Error: ${response.data.message || 'Unknown error'}`, 'red');
    }
  } catch (error) {
    log(`❌ Error fetching students: ${error.message}`, 'red');
  }
};

getStudents();
