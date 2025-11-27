const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

const checkSubjects = async () => {
  try {
    // Login first
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      login_id: 'F001',
      password: 'faculty123'
    });

    if (loginResponse.data.success) {
      const token = loginResponse.data.token;
      
      // Get all subjects
      const subjectsResponse = await axios.get(`${BASE_URL}/api/subjects`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('Subjects in database:', subjectsResponse.data);
    } else {
      console.log('Login failed:', loginResponse.data.message);
    }
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

checkSubjects();