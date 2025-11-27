const axios = require('axios');
const bcrypt = require('bcryptjs');
const { 
  generateStudents, 
  generateFaculties, 
  generateDevices, 
  generateRooms,
  generateTestStudent,
  generateTestFaculty,
  generateSubject
} = require('./test-data-generator');

const BASE_URL = 'http://localhost:3001';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

// Global authentication token storage
let authToken = null;

const makeRequest = async (method, endpoint, data = null, expectedStatus = 200, useAuth = false) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // Add authorization header if token exists and auth is requested
    if (useAuth && authToken) {
      config.headers['Authorization'] = `Bearer ${authToken}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: response.status === expectedStatus, data: response.data, status: response.status };
  } catch (error) {
    if (error.response) {
      return { success: error.response.status === expectedStatus, data: error.response.data, status: error.response.status };
    }
    return { success: false, data: error.message, status: 0 };
  }
};

// Function to login and get token
const getAuth = async () => {
  log('\n🔐 Authenticating with backend...', 'yellow');

  try {
    const loginResponse = await axios({
      method: 'POST',
      url: `${BASE_URL}/api/auth/login`,
      data: {
        login_id: "F001",
        password: "faculty123"
      },
      headers: { 'Content-Type': 'application/json' }
    });

    if (loginResponse.data.success && loginResponse.data.token) {
      authToken = loginResponse.data.token;
      log('✅ Authentication successful!', 'green');
      log(`📝 Token: ${authToken.substring(0, 50)}...`, 'yellow');
      return true;
    } else {
      log('❌ Authentication failed', 'red');
      log(`Error: ${loginResponse.data.message || 'Unknown error'}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Authentication error: ${error.message}`, 'red');
    return false;
  }
};

const generateHash = async (password) => {
  const salt = await bcrypt.genSalt(12);
  return await bcrypt.hash(password, salt);
};

const seedData = async () => {
  log('\n🌱 Starting Data Seeding\n', 'blue');

  // Get authentication token first
  await getAuth();

  let successCount = 0;
  let totalCount = 0;

  // Generate password hashes
  log('🔐 Generating password hashes...', 'yellow');
  const studentPasswordHash = await generateHash('student123');
  const facultyPasswordHash = await generateHash('faculty123');
  log('✅ Password hashes generated', 'green');

  if (authToken) {
    // Seed Devices
    log('\n🔧 Seeding Devices', 'blue');

    const devices = generateDevices(5);

    for (const device of devices) {
      totalCount++;
      const result = await makeRequest('POST', '/api/devices', device, 201, true);
      if (result.success || result.status === 400) { // 400 means already exists
        log(`   ✅ Device ${device.device_id} - ${device.name}`, 'green');
        successCount++;
      } else {
        log(`   ❌ Failed to create device ${device.device_id}: ${result.data.message}`, 'red');
      }
    }

    // Seed Rooms
    log('\n🏠 Seeding Rooms', 'blue');

    const rooms = generateRooms(devices, 5);

    for (const room of rooms) {
      totalCount++;
      const result = await makeRequest('POST', '/api/rooms', room, 201, true);
      if (result.success || result.status === 400) { // 400 means already exists
        log(`   ✅ Room ${room.room_number} -> Device ${room.device_id}`, 'green');
        successCount++;
      } else {
        log(`   ❌ Failed to create room ${room.room_number}: ${result.data.message}`, 'red');
      }
    }

    // Seed Users (Students)
    log('\n👨‍🎓 Seeding Students', 'blue');

    // Generate 5 students with required fields
    const students = generateStudents(5).map(student => ({
      ...student,
      password: 'student123', // Use plain text password instead of hash for API
      role: 'student' // Ensure role is explicitly set
    }));

    for (const student of students) {
      totalCount++;
      const result = await makeRequest('POST', '/api/users', student, 201, true);
      if (result.success || result.status === 400) { // 400 means already exists
        log(`   ✅ Student ${student.student_id} - ${student.name}`, 'green');
        successCount++;
      } else {
        log(`   ❌ Failed to create student ${student.student_id}: ${result.data.message}`, 'red');
      }
    }

    // Seed Users (Faculty)
    log('\n👨‍🏫 Seeding Faculty', 'blue');

    // Generate 3 faculty with all required fields
    const faculty = generateFaculties(3).map(facultyMember => ({
      ...facultyMember,
      password: 'faculty123', // Use plain text password instead of hash for API
      role: 'faculty', // Ensure role is explicitly set
      department: facultyMember.department || 'Computer Science' // Ensure department is provided
    }));

    for (const prof of faculty) {
      totalCount++;
      const result = await makeRequest('POST', '/api/users', prof, 201, true);
      if (result.success || result.status === 400) { // 400 means already exists
        log(`   ✅ Faculty ${prof.faculty_id} - ${prof.name}`, 'green');
        successCount++;
      } else {
        log(`   ❌ Failed to create faculty ${prof.faculty_id}: ${result.data.message}`, 'red');
      }
    }

    // Seed Subjects
    log('\n📚 Seeding Subjects', 'blue');

    const subjects = [
      generateSubject(1),
      generateSubject(2),
      generateSubject(3),
    ];

    for (const subject of subjects) {
      totalCount++;
      const result = await makeRequest('POST', '/api/subjects', subject, 201, true);
      if (result.success || result.status === 400) { // 400 means already exists
        log(`   ✅ Subject ${subject.subject}`, 'green');
        successCount++;
      } else {
        log(`   ❌ Failed to create subject ${subject.subject}: ${result.data.message}`, 'red');
      }
    }

    // Seed Admin User
    log('\n 👑 Seeding Admin User', 'blue');
    totalCount++;
    const adminUser = {
      role: 'admin',
      card_id: 'ADMIN001',
      name: 'Administrator',
      password: 'admin123',
      email: 'admin@example.com',
      faculty_id: 'ADM001', // Use faculty_id to allow login since auth only checks faculty_id/student_id
      department: 'Administration'
    };

    const adminResult = await makeRequest('POST', '/api/users', adminUser, 201, true);
    if (adminResult.success || (adminResult.status === 400 && adminResult.data.message.includes('already exists'))) {
      log(`   ✅ Admin user ADM001 - Administrator`, 'green');
      successCount++;
    } else {
      log(`   ❌ Failed to create admin user: ${adminResult.data.message}`, 'red');
    }
  } else {
    log('⚠️ Authentication failed, skipping seeding', 'yellow');
    return false;
  }

  // Summary
  log('\n📊 Seeding Summary', 'blue');
  log(`Total operations: ${totalCount}`);
  log(`Successful: ${successCount}`, 'green');
  log(`Failed: ${totalCount - successCount}`, totalCount === successCount ? 'green' : 'red');
  
  if (successCount === totalCount) {
    log('\n🎉 All data seeded successfully!', 'green');
  } else {
    log('\n⚠️  Some seeding operations failed. Check output above.', 'yellow');
  }

  // Test login with seeded data
  log('\n🔐 Testing Login with Seeded Data', 'blue');

  // Use the same login credentials as used for the initial auth (for testing purposes)
  // If we have the faculty that was created in this run, we can try to login with F001
  // Otherwise, try with default credentials
  const studentLogin = await makeRequest('POST', '/api/auth/login', {
    login_id: "F001", // Try with the default faculty login
    password: "faculty123"
  });

  if (studentLogin.success) {
    log(`   ✅ Faculty login successful (F001)`, 'green');
    log(`   📝 Token: ${studentLogin.data.token?.substring(0, 50)}...`, 'yellow');
  } else {
    log(`   ❌ Faculty login failed: ${studentLogin.data.message}`, 'red');
  }

  // Try with different test credentials if the first attempt failed
  if (!studentLogin.success) {
    const testFacultyLogin = await makeRequest('POST', '/api/auth/login', {
      login_id: "F001",
      password: "faculty123"
    });

    if (testFacultyLogin.success) {
      log(`   ✅ Faculty login successful (F001)`, 'green');
      log(`   📝 Token: ${testFacultyLogin.data.token?.substring(0, 50)}...`, 'yellow');
    } else {
      log(`   ❌ Faculty login failed: ${testFacultyLogin.data.message}`, 'red');
    }
  }

  return successCount === totalCount;
};

// Run if called directly
if (require.main === module) {
  seedData().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { seedData };
