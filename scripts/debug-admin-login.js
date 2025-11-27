const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

const testFacultyLogin = async () => {
  try {
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'F001',
      password: 'faculty123'
    });
    
    if (loginResponse.data.success) {
      return loginResponse.data.token;
    } else {
      console.log('Faculty login failed:', loginResponse.data.message);
      return null;
    }
  } catch (error) {
    console.error('Faculty login error:', error.response?.data || error.message);
    return null;
  }
};

const getUsers = async (token) => {
  try {
    const usersResponse = await axios.get(`${BASE_URL}/api/users`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Users in database:', JSON.stringify(usersResponse.data, null, 2));
  } catch (error) {
    console.error('Get users error:', error.response?.data || error.message);
  }
};

const specificAdminLogin = async () => {
  try {
    console.log('Attempting to login with ADM001...');
    const loginResponse = await axios.post(
      `${BASE_URL}/api/auth/login`,
      {
        login_id: 'ADM001',
        password: 'admin123'
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000  // 10 second timeout
      }
    );

    if (loginResponse.data.success) {
      console.log('Admin login successful!', loginResponse.data);
    } else {
      console.log('Admin login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Admin login error:', error.code || error.response?.data || error.message);
  }
};

const runTest = async () => {
  console.log('Step 1: Getting faculty token...');
  const token = await testFacultyLogin();
  
  if (token) {
    console.log('Step 2: Getting all users...');
    await getUsers(token);
    
    console.log('\nStep 3: Testing admin login with ADM001...');
    await specificAdminLogin();
  }
};

runTest();