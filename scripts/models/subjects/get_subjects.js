const axios = require('axios');
require('dotenv').config();
const { log, getAuth } = require('../../test-helpers');

const BASE_URL = 'http://localhost:3001';

const getSubjects = async () => {
  log('\n📚 Fetching subjects...', 'yellow');
  const token = await getAuth();

  if (!token) {
    log('❌ Cannot fetch subjects without authentication.', 'red');
    return;
  }

  try {
    const method = 'GET';
    const url = `${BASE_URL}/api/subjects`;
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
      log('✅ Subjects fetched successfully!', 'green');
      console.log(JSON.stringify(response.data.data, null, 2));
    } else {
      log('❌ Failed to fetch subjects.', 'red');
      log(`Error: ${response.data.message || 'Unknown error'}`, 'red');
    }
  } catch (error) {
    log(`❌ Error fetching subjects: ${error.message}`, 'red');
  }
};

getSubjects();
