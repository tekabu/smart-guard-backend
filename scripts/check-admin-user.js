const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

const checkAdminUser = async () => {
  try {
    // Login first
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'F001',
      password: 'faculty123'
    });

    if (loginResponse.data.success) {
      const token = loginResponse.data.token;
      
      // Get the admin user specifically
      const usersResponse = await axios.get(`${BASE_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        params: {
          search: 'Administrator'  // Search for the administrator user
        }
      });
      
      console.log('Admin user found:', JSON.stringify(usersResponse.data, null, 2));
    } else {
      console.log('Login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

const checkAdminByFacultyId = async () => {
  try {
    // Login first
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'F001',
      password: 'faculty123'
    });

    if (loginResponse.data.success) {
      const token = loginResponse.data.token;
      
      // Get user by faculty_id (if admin has it set)
      try {
        const userResponse = await axios.get(`${BASE_URL}/api/users/faculty/ADM001`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('Admin user by faculty_id found:', JSON.stringify(userResponse.data, null, 2));
      } catch (err) {
        console.log('Admin user by faculty_id not found (expected if field not set):', err.response?.data?.message || err.message);
      }
    } else {
      console.log('Login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

const runChecks = async () => {
  await checkAdminUser();
  await checkAdminByFacultyId();
};

runChecks();