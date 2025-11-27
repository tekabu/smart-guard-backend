const { log, testResult, makeRequest, getAuth, getAdminAuth } = require('./test-helpers');

const runSubjectTests = async () => {
  log('\n📚 Subject Tests (Protected Endpoints)', 'blue');
  let passedTests = 0;
  let totalTests = 0;
  let subjectId;

  await getAuth();

  const { faker } = require('./test-data-generator');

  // Test data - Generate unique test subjects each time
  const testSubject = { subject: `TEST_${faker.string.uuid()}` };
  // For updates, we only generate the update subject when we need it to ensure maximum uniqueness
  let updatedSubject;

  // --- Create Subject ---
  totalTests++;
  const createSubject = await makeRequest('POST', '/api/subjects', testSubject, 201, true);
  if (createSubject.status === 400 && createSubject.data.message.includes('Subject already exists')) {
    testResult('Create Subject (Positive)', true, 'Subject already exists (expected on 2nd run)');
    passedTests++;
    const subjects = await makeRequest('GET', '/api/subjects', null, 200, true);
    const foundSubject = subjects.data.data.find(s => s.subject === testSubject.subject);
    subjectId = foundSubject._id;
  } else {
    testResult('Create Subject (Positive)', createSubject.success, createSubject.data.message);
    if (createSubject.success) {
      passedTests++;
      subjectId = createSubject.data.data._id;
    }
  }

  // Create Subject (Duplicate) 
  totalTests++;
  const duplicateSubject = await makeRequest('POST', '/api/subjects', testSubject, 400, true);
  testResult('Create Subject (Duplicate)', duplicateSubject.success, duplicateSubject.data.message);
  if (duplicateSubject.success) passedTests++;

  // Create Subject (Missing field) 
  totalTests++;
  const missingFieldSubject = { }; // Missing 'subject' field
  const missingField = await makeRequest('POST', '/api/subjects', missingFieldSubject, 400, true);
  testResult('Create Subject (Missing field)', missingField.success, missingField.data.message);
  if (missingField.success) passedTests++;

  // --- Get Subjects ---
  totalTests++;
  const getSubjects = await makeRequest('GET', '/api/subjects', null, 200, true);
  testResult('Get All Subjects', getSubjects.success);
  if (getSubjects.success) passedTests++;

  // Get Subject by ID (Positive) 
  if (subjectId) {
    totalTests++;
    const getSubjectById = await makeRequest('GET', `/api/subjects/${subjectId}`, null, 200, true);
    testResult('Get Subject by ID (Positive)', getSubjectById.success);
    if (getSubjectById.success) passedTests++;
  }

  // Get Subject by ID (Not Found) 
  totalTests++;
  const getNonExistentSubject = await makeRequest('GET', '/api/subjects/60f7eabc1234567890abcdef', null, 404, true);
  testResult('Get Subject by ID (Not Found)', getNonExistentSubject.success);
  if (getNonExistentSubject.success) passedTests++;

  // --- Update Subject ---
  if (subjectId) {
    totalTests++;
    // Generate a highly unique subject name using timestamp to avoid collisions with existing subjects
    updatedSubject = { subject: `UPDATE_${Date.now()}_${faker.string.uuid()}` };
    const updateSubject = await makeRequest('PUT', `/api/subjects/${subjectId}`, updatedSubject, 200, true);
    testResult('Update Subject (Positive)', updateSubject.success, updateSubject.data.message);
    if (updateSubject.success) passedTests++;
  }

  // Update Subject (Not Found) 
  totalTests++;
  const updateNonExistentSubject = await makeRequest('PUT', '/api/subjects/60f7eabc1234567890abcdef', updatedSubject, 404, true);
  testResult('Update Subject (Not Found)', updateNonExistentSubject.success, updateNonExistentSubject.data.message);
  if (updateNonExistentSubject.success) passedTests++;

  // --- Delete Subject ---
  // Note: Assuming 'admin' role is required for delete, and faculty123 is not admin.
  totalTests++;
  if (subjectId) {
    const deleteSubject = await makeRequest('DELETE', `/api/subjects/${subjectId}`, null, 403, true);
    testResult('Delete Subject (Negative - No Permission)', deleteSubject.success, deleteSubject.data.message);
    if (deleteSubject.success) passedTests++;
  } else {
    testResult('Delete Subject (Negative - No Permission)', false, 'No subjectId to attempt delete');
  }

  totalTests++;
  const deleteNonExistentSubject = await makeRequest('DELETE', '/api/subjects/60f7eabc1234567890abcdef', null, 403, true);
  testResult('Delete Subject (Not Exists)', deleteNonExistentSubject.success, deleteNonExistentSubject.data.message);
  if (deleteNonExistentSubject.success) passedTests++;

  log(`
📚 Subject Tests Summary: ${passedTests}/${totalTests} tests passed`,
    passedTests === totalTests ? 'green' : 'yellow');

  return { testPassed: passedTests === totalTests, subjectId };
};

const cleanupSubjects = async (subjectId) => {
  if (subjectId) {
    try {
      const adminToken = await getAdminAuth();
      if (!adminToken) {
        log('⚠️ Admin authentication failed for cleanup, skipping subject deletion.', 'yellow');
        return;
      }
      const deleteResult = await makeRequest('DELETE', `/api/subjects/${subjectId}`, null, 200, false, true); // useAdminAuth = true
      if (deleteResult.success) {
        log(`Cleaned up subject with ID: ${subjectId}`, 'yellow');
      } else {
        log(`Failed to clean up subject with ID: ${subjectId}. Error: ${deleteResult.data.message || deleteResult.data}`, 'red');
      }
    } catch (error) {
      log(`Error during subject cleanup: ${error.message}`, 'red');
    }
  }
};

// Run if called directly
if (require.main === module) {
  runSubjectTests().then(async ({ testPassed, subjectId }) => {
    if (subjectId) {
      await cleanupSubjects(subjectId);
    }
    process.exit(testPassed ? 0 : 1);
  });
};

module.exports = { runSubjectTests };
