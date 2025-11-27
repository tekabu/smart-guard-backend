const { runTests } = require('./test-api');
const { runDuplicateTests } = require('./test-duplicates');
const { connectDB } = require('./test-db');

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

const runAllTests = async () => {
  log('\n🧪 SMART GUARD - COMPREHENSIVE TEST SUITE', 'cyan');
  log('==========================================', 'cyan');
  
  const results = {
    database: { passed: false, name: 'Database Connection' },
    api: { passed: false, name: 'API Functionality' },
    duplicates: { passed: false, name: 'Duplicate Prevention' }
  };

  // 1. Database Connection Test
  log('\n📊 Phase 1: Database Connection Test', 'blue');
  try {
    results.database.passed = await connectDB();
    if (results.database.passed) {
      log('✅ Database connection test passed', 'green');
    } else {
      log('❌ Database connection test failed', 'red');
    }
  } catch (error) {
    log(`❌ Database test error: ${error.message}`, 'red');
    results.database.passed = false;
  }

  // 2. API Functionality Tests
  log('\n🚀 Phase 2: API Functionality Tests', 'blue');
  try {
    results.api.passed = await runTests();
    if (results.api.passed) {
      log('✅ API functionality tests passed', 'green');
    } else {
      log('❌ API functionality tests failed', 'red');
    }
  } catch (error) {
    log(`❌ API tests error: ${error.message}`, 'red');
    results.api.passed = false;
  }

  // 3. Duplicate Prevention Tests
  log('\n🚫 Phase 3: Duplicate Prevention Tests', 'blue');
  try {
    results.duplicates.passed = await runDuplicateTests();
    if (results.duplicates.passed) {
      log('✅ Duplicate prevention tests passed', 'green');
    } else {
      log('❌ Duplicate prevention tests failed', 'red');
    }
  } catch (error) {
    log(`❌ Duplicate tests error: ${error.message}`, 'red');
    results.duplicates.passed = false;
  }

  // Final Summary
  log('\n📋 FINAL TEST RESULTS', 'cyan');
  log('========================', 'cyan');
  
  const passedCount = Object.values(results).filter(r => r.passed).length;
  const totalCount = Object.keys(results).length;
  
  Object.entries(results).forEach(([key, result]) => {
    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    const color = result.passed ? 'green' : 'red';
    log(`${status} ${result.name}`, color);
  });
  
  log(`\n📊 Overall: ${passedCount}/${totalCount} test suites passed`, 
      passedCount === totalCount ? 'green' : 'yellow');
  
  const successRate = ((passedCount / totalCount) * 100).toFixed(1);
  log(`📈 Success Rate: ${successRate}%`, 
      passedCount === totalCount ? 'green' : 'yellow');

  if (passedCount === totalCount) {
    log('\n🎉 ALL TESTS PASSED! System is ready for deployment.', 'green');
    log('✨ Smart Guard backend is functioning correctly.', 'green');
  } else {
    log('\n⚠️  SOME TESTS FAILED!', 'yellow');
    log('🔧 Please review the failed tests and fix issues before deployment.', 'yellow');
    
    if (!results.database.passed) {
      log('💡 Check MongoDB connection and configuration.', 'yellow');
    }
    if (!results.api.passed) {
      log('💡 Review API endpoints and ensure backend server is running.', 'yellow');
    }
    if (!results.duplicates.passed) {
      log('💡 Check duplicate validation logic in the backend.', 'yellow');
    }
  }

  return passedCount === totalCount;
};

// Run if called directly
if (require.main === module) {
  runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { runAllTests };