const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

const testAdm1Login = async () => {
  try {
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'ADM001',
      password: 'admin123'
    });

    if (loginResponse.data.success) {
      console.log('Admin login successful!', loginResponse.data);
    } else {
      console.log('Admin login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Admin login error:', error.response?.data || error.message);
  }
};

const testDefaultAdmin = async () => {
  try {
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'admin',
      password: 'admin123'
    });

    if (loginResponse.data.success) {
      console.log('Default admin login successful!', loginResponse.data);
    } else {
      console.log('Default admin login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Default admin login error:', error.response?.data || error.message);
  }
};

const testFacultyLogin = async () => {
  try {
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'F001',
      password: 'faculty123'
    });

    if (loginResponse.data.success) {
      console.log('Faculty login successful!', loginResponse.data);
    } else {
      console.log('Faculty login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Faculty login error:', error.response?.data || error.message);
  }
};

const runTests = async () => {
  console.log('Testing faculty login (should work):');
  await testFacultyLogin();

  console.log('\nTesting admin login (ADM001):');
  await testAdm1Login();

  console.log('\nTesting default admin login (admin):');
  await testDefaultAdmin();
};

runTests();