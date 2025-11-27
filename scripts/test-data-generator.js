const { faker } = require('@faker-js/faker');

// Set a seed for reproducible test data
faker.seed(12345);

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

// Custom generators for university-specific data
const generateStudentId = (year = 2023) => {
  const random = Math.floor(Math.random() * 900000) + 100000;
  return `${year}${random}`;
};

const generateFacultyId = () => {
  const departments = ['CS', 'IT', 'CE', 'EE', 'ME', 'PH', 'CH', 'MA'];
  const dept = departments[Math.floor(Math.random() * departments.length)];
  const number = Math.floor(Math.random() * 900) + 100;
  return `FAC${dept}${number}`;
};

const generateDeviceId = () => {
  const types = ['DEV', 'DOR', 'ACC', 'SEC'];
  const type = types[Math.floor(Math.random() * types.length)];
  const number = Math.floor(Math.random() * 900) + 100;
  return `${type}${number}`;
};

const generateRoomNumber = () => {
  const buildings = ['A', 'B', 'C', 'D', 'E'];
  const building = buildings[Math.floor(Math.random() * buildings.length)];
  const floor = Math.floor(Math.random() * 5) + 1;
  const room = Math.floor(Math.random() * 50) + 1;
  return `${building}${floor}${room.toString().padStart(2, '0')}`;
};

const generateCardId = () => {
  return faker.string.alphanumeric({ length: 8, casing: 'upper' });
};

// Student data generator
const generateStudent = (overrides = {}) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const studentId = generateStudentId();
  const cardId = generateCardId();
  
  return {
    role: 'student',
    card_id: cardId,
    student_id: studentId,
    name: `${firstName} ${lastName}`,
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    course: faker.helpers.arrayElement([
      'Computer Science',
      'Information Technology',
      'Computer Engineering',
      'Software Engineering',
      'Data Science',
      'Cybersecurity'
    ]),
    year_level: faker.helpers.arrayElement(['1st Year', '2nd Year', '3rd Year', '4th Year']),
    password: 'student123', // Default test password
    active: true,
    ...overrides
  };
};

// Faculty data generator
const generateFaculty = (overrides = {}) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const facultyId = generateFacultyId();
  const cardId = generateCardId();
  
  return {
    role: 'faculty',
    card_id: cardId,
    faculty_id: facultyId,
    name: `${firstName} ${lastName}`,
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    department: faker.helpers.arrayElement([
      'Computer Science',
      'Information Technology',
      'Computer Engineering',
      'Electrical Engineering',
      'Mathematics',
      'Physics'
    ]),
    password: 'faculty123', // Default test password
    clearance: true,
    active: true,
    ...overrides
  };
};

// Device data generator
const generateDevice = (overrides = {}) => {
  const deviceId = generateDeviceId();
  const locations = [
    'Main Entrance',
    'Library',
    'Laboratory',
    'Cafeteria',
    'Server Room',
    'Conference Room',
    'Lecture Hall',
    'Office Building'
  ];
  
  return {
    device_id: deviceId,
    name: `${locations[Math.floor(Math.random() * locations.length)]} Door`,
    door_open_time_secs: faker.helpers.arrayElement([10, 15, 30, 45, 60]),
    ...overrides
  };
};

// Room data generator
const generateRoom = (deviceId, overrides = {}) => {
  const roomNumber = generateRoomNumber();
  
  return {
    room_number: roomNumber,
    device_id: deviceId,
    ...overrides
  };
};

// Batch generators
const generateStudents = (count = 5) => {
  return Array.from({ length: count }, (_, index) => 
    generateStudent({ 
      student_id: generateStudentId(2023 + Math.floor(index / 3)),
      card_id: generateCardId() 
    })
  );
};

const generateFaculties = (count = 3) => {
  return Array.from({ length: count }, () => 
    generateFaculty({ 
      faculty_id: generateFacultyId(),
      card_id: generateCardId() 
    })
  );
};

const generateDevices = (count = 5) => {
  return Array.from({ length: count }, () => 
    generateDevice({ device_id: generateDeviceId() })
  );
};

const generateRooms = (devices, count = 5) => {
  return Array.from({ length: Math.min(count, devices.length) }, (_, index) => 
    generateRoom(devices[index].device_id)
  );
};

// Test-specific generators (deterministic for duplicate testing)
const generateTestStudent = (index = 1) => {
  return generateStudent({
    student_id: `TEST2023${index.toString().padStart(3, '0')}`,
    card_id: `TESTCARD${index.toString().padStart(3, '0')}`,
    name: `Test Student ${index}`,
    email: `test.student${index}@university.edu`
  });
};

const generateTestFaculty = (index = 1) => {
  return generateFaculty({
    faculty_id: `TESTFAC${index.toString().padStart(3, '0')}`,
    card_id: `TESTFACCARD${index.toString().padStart(3, '0')}`,
    name: `Test Faculty ${index}`,
    email: `test.faculty${index}@university.edu`
  });
};

const generateTestDevice = (index = 1) => {
  return generateDevice({
    device_id: `TESTDEV${index.toString().padStart(3, '0')}`,
    name: `Test Device ${index}`
  });
};

const generateTestRoom = (deviceId, index = 1) => {
  return generateRoom(deviceId, {
    room_number: `TEST${index.toString().padStart(3, '0')}`
  });
};

const generateSubject = (index = 1) => {
  return {
    subject: `Test Subject ${index}`,
  };
};

// Utility function to display generated data
const displayGeneratedData = (data, type) => {
  log(`\n📊 Generated ${type} Data:`, 'cyan');
  log('================================', 'cyan');
  
  if (Array.isArray(data)) {
    data.forEach((item, index) => {
      log(`\n${index + 1}. ${type} Details:`, 'blue');
      Object.entries(item).forEach(([key, value]) => {
        log(`   ${key}: ${value}`, 'yellow');
      });
    });
  } else {
    Object.entries(data).forEach(([key, value]) => {
      log(`${key}: ${value}`, 'yellow');
    });
  }
};

// Export all generators
module.exports = {
  // Individual generators
  generateStudent,
  generateFaculty,
  generateDevice,
  generateRoom,
  
  // Batch generators
  generateStudents,
  generateFaculties,
  generateDevices,
  generateRooms,
  
  // Test-specific generators (deterministic)
  generateTestStudent,
  generateTestFaculty,
  generateTestDevice,
  generateTestRoom,
  generateSubject,
  
  // Utilities
  generateStudentId,
  generateFacultyId,
  generateDeviceId,
  generateRoomNumber,
  generateCardId,
  displayGeneratedData,
  
  // Faker instance for custom generators
  faker
};
