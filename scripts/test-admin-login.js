const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

const testAdminLogin = async () => {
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

testAdminLogin();