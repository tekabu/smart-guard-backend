const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

const createNewAdmin = async () => {
  try {
    // Login as faculty first
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'F001',
      password: 'faculty123'
    });

    if (loginResponse.data.success) {
      const token = loginResponse.data.token;
      
      console.log('Faculty login successful, creating new admin user...');

      // Try to create admin user with new faculty_id
      const adminUser = {
        role: 'admin',
        card_id: 'ADMIN002',
        name: 'Test Administrator',
        password: 'admin123',
        email: 'admin2@example.com',
        faculty_id: 'ADM002', // Different ID
        department: 'Administration'
      };

      const createResponse = await axios.post(`${BASE_URL}/api/users`, adminUser, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('New admin creation result:', createResponse.data);
      
      // Now try to login with the new admin
      console.log('Attempting to login as new admin...');
      const adminLoginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
        login_id: 'ADM002',
        password: 'admin123'
      });
      
      console.log('New admin login result:', adminLoginResponse.data);
      
    } else {
      console.log('Login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

createNewAdmin();