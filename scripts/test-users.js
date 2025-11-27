const { log, testResult, makeRequest, getAuth } = require('./test-helpers');
const { generateTestStudent, generateTestFaculty } = require('./test-data-generator');

const runUserTests = async () => {
  log('\n👥 User Tests (Protected Endpoints)', 'blue');
  let passedTests = 0;
  let totalTests = 0;
  let studentId;
  let facultyId;

  await getAuth();

  // Test data
  const testStudent = generateTestStudent(1);
  const testFaculty = generateTestFaculty(1);
  const updatedStudentData = { name: 'Updated Test Student' };
  const updatedFacultyData = { name: 'Updated Test Faculty' };

  // --- Student Tests ---
  log('\n👨‍🎓 Student Tests', 'blue');

  // Create Student (Positive)
  totalTests++;
  const createStudent = await makeRequest('POST', '/api/users', testStudent, 201, true);
  if (createStudent.status === 400 && createStudent.data.message.includes('already exists')) {
    testResult('Create Student (Positive)', true, 'Student already exists (expected on 2nd run)');
    passedTests++;
    const user = await makeRequest('GET', `/api/users`, null, 200, true);
    const foundStudent = user.data.data.find(u => u.student_id === testStudent.student_id);
    studentId = foundStudent._id;
  } else {
    testResult('Create Student (Positive)', createStudent.success, createStudent.data.message);
    if (createStudent.success) {
      passedTests++;
      studentId = createStudent.data.data._id;
    }
  }

  // Create Student (Duplicate student_id)
  totalTests++;
  const duplicateStudent = await makeRequest('POST', '/api/users', { ...generateTestStudent(2), student_id: testStudent.student_id }, 400, true);
  testResult('Create Student (Duplicate student_id)', duplicateStudent.success, duplicateStudent.data.message);
  if (duplicateStudent.success) passedTests++;

  // Create Student (Duplicate card_id)
  totalTests++;
  const duplicateCard = await makeRequest('POST', '/api/users', { ...generateTestStudent(3), card_id: testStudent.card_id }, 400, true);
  testResult('Create Student (Duplicate card_id)', duplicateCard.success, duplicateCard.data.message);
  if (duplicateCard.success) passedTests++;
  
  // Create Student (Missing name)
  totalTests++;
  const { name, ...missingNameStudent } = testStudent;
  const missingName = await makeRequest('POST', '/api/users', missingNameStudent, 400, true);
  testResult('Create Student (Missing name)', missingName.success, missingName.data.message);
  if (missingName.success) passedTests++;

  // Read All Users
  totalTests++;
  const getAllUsers = await makeRequest('GET', '/api/users', null, 200, true);
  testResult('Get All Users', getAllUsers.success);
  if (getAllUsers.success) passedTests++;

  // Read One Student (Positive)
  if (studentId) {
    totalTests++;
    const getStudent = await makeRequest('GET', `/api/users/${studentId}`, null, 200, true);
    testResult('Get One Student (Positive)', getStudent.success);
    if (getStudent.success) passedTests++;
  }

  // Read One Student (Not Exists)
  totalTests++;
  const getNonExistentStudent = await makeRequest('GET', '/api/users/60f7eabc1234567890abcdef', null, 404, true);
  testResult('Get One Student (Not Exists)', getNonExistentStudent.success);
  if (getNonExistentStudent.success) passedTests++;

  // Update Student (Positive)
  if (studentId) {
    totalTests++;
    const updateStudent = await makeRequest('PUT', `/api/users/${studentId}`, updatedStudentData, 200, true);
    testResult('Update Student (Positive)', updateStudent.success, updateStudent.data.message);
    if (updateStudent.success) passedTests++;
  }

  // --- Faculty Tests ---
  log('\n👨‍🏫 Faculty Tests', 'blue');

  // Create Faculty (Positive)
  totalTests++;
  const createFaculty = await makeRequest('POST', '/api/users', testFaculty, 201, true);
  if (createFaculty.status === 400 && createFaculty.data.message.includes('already exists')) {
    testResult('Create Faculty (Positive)', true, 'Faculty already exists (expected on 2nd run)');
    passedTests++;
    const user = await makeRequest('GET', `/api/users`, null, 200, true);
    const foundFaculty = user.data.data.find(u => u.faculty_id === testFaculty.faculty_id);
    facultyId = foundFaculty._id;
  } else {
    testResult('Create Faculty (Positive)', createFaculty.success, createFaculty.data.message);
    if (createFaculty.success) {
      passedTests++;
      facultyId = createFaculty.data.data._id;
    }
  }

  // Create Faculty (Duplicate faculty_id)
  totalTests++;
  const duplicateFaculty = await makeRequest('POST', '/api/users', { ...generateTestFaculty(2), faculty_id: testFaculty.faculty_id }, 400, true);
  testResult('Create Faculty (Duplicate faculty_id)', duplicateFaculty.success, duplicateFaculty.data.message);
  if (duplicateFaculty.success) passedTests++;

  // Update Faculty (Positive)
  if (facultyId) {
    totalTests++;
    const updateFaculty = await makeRequest('PUT', `/api/users/${facultyId}`, updatedFacultyData, 200, true);
    testResult('Update Faculty (Positive)', updateFaculty.success, updateFaculty.data.message);
    if (updateFaculty.success) passedTests++;
  }

  // --- Deletion Tests ---
  log('\n🗑️ Deletion Tests', 'blue');
  // Delete Student (Negative - No Permission)
  if (studentId) {
    totalTests++;
    const deleteStudent = await makeRequest('DELETE', `/api/users/${studentId}`, null, 403, true);
    testResult('Delete Student (Negative - No Permission)', deleteStudent.success, deleteStudent.data.message);
    if (deleteStudent.success) passedTests++;
  }

  // Delete Faculty (Negative - No Permission)
  if (facultyId) {
    totalTests++;
    const deleteFaculty = await makeRequest('DELETE', `/api/users/${facultyId}`, null, 403, true);
    testResult('Delete Faculty (Negative - No Permission)', deleteFaculty.success, deleteFaculty.data.message);
    if (deleteFaculty.success) passedTests++;
  }

  // Delete User (Not Exists)
  totalTests++;
  const deleteNonExistentUser = await makeRequest('DELETE', '/api/users/60f7eabc1234567890abcdef', null, 403, true);
  testResult('Delete User (Not Exists)', deleteNonExistentUser.success, deleteNonExistentUser.data.message);
  if (deleteNonExistentUser.success) passedTests++;

  // Cleanup the created users
  if (studentId) {
    // We need a user with permission to delete. For now, we just test that we can't delete.
    // In a real scenario, we would login as an admin to cleanup.
  }
  if (facultyId) {
    // Same as above.
  }

  log(`\n👥 User Tests Summary: ${passedTests}/${totalTests} tests passed`,
    passedTests === totalTests ? 'green' : 'yellow');

  return passedTests === totalTests;
};

// Run if called directly
if (require.main === module) {
  runUserTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { runUserTests };
