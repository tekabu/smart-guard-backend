const { connectDB } = require('./test-db');
const { runHealthTests } = require('./test-health');
const { runLoginTests } = require('./test-login');
const { runDeviceTests } = require('./test-devices');
const { runRoomTests } = require('./test-rooms');
const { runUserTests } = require('./test-users');
const { runSubjectTests } = require('./test-subjects');
const { runScheduleTests } = require('./test-schedules');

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
    health: { passed: false, name: 'API Health' },
    login: { passed: false, name: 'Authentication' },
    users: { passed: false, name: 'User Management' },
    devices: { passed: false, name: 'Device Management' },
    rooms: { passed: false, name: 'Room Management' },
    subjects: { passed: false, name: 'Subject Management' },
    schedules: { passed: false, name: 'Schedule Management' }
  };

  const runTestPhase = async (phase, name, testFn) => {
    log(`\n📊 Phase: ${name}`, 'blue');
    try {
      const success = await testFn();
      results[phase].passed = success;
      if (success) {
        log(`✅ ${name} tests passed`, 'green');
      } else {
        log(`❌ ${name} tests failed`, 'red');
      }
    } catch (error) {
      log(`❌ ${name} tests error: ${error.message}`, 'red');
      results[phase].passed = false;
    }
  };
  
  await runTestPhase('database', 'Database Connection', connectDB);
  await runTestPhase('health', 'API Health', runHealthTests);
  await runTestPhase('login', 'Authentication', runLoginTests);
  await runTestPhase('users', 'User Management', runUserTests);
  await runTestPhase('devices', 'Device Management', runDeviceTests);
  await runTestPhase('rooms', 'Room Management', runRoomTests);
  await runTestPhase('subjects', 'Subject Management', runSubjectTests);
  await runTestPhase('schedules', 'Schedule Management', runScheduleTests);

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