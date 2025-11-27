const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    
    if (!mongoUri) {
      console.log('❌ MONGODB_URI environment variable is not defined');
      return false;
    }

    const conn = await mongoose.connect(mongoUri);
    console.log('✅ MongoDB Connected:', conn.connection.host);
    
    // Test database operations
    const db = mongoose.connection.db;
    
    // List collections
    const collections = await db.listCollections().toArray();
    console.log('📁 Collections found:', collections.length);
    collections.forEach(col => console.log(`   - ${col.name}`));
    
    // Test basic operations
    try {
      const usersCount = await db.collection('users').countDocuments();
      const devicesCount = await db.collection('devices').countDocuments();
      const roomsCount = await db.collection('rooms').countDocuments();
      
      console.log('📊 Document counts:');
      console.log(`   - Users: ${usersCount}`);
      console.log(`   - Devices: ${devicesCount}`);
      console.log(`   - Rooms: ${roomsCount}`);
      
      // Test sample query
      if (devicesCount > 0) {
        const sampleDevice = await db.collection('devices').findOne();
        console.log('🔍 Sample device:', sampleDevice.device_id, '-', sampleDevice.name);
      }
      
      if (roomsCount > 0) {
        const sampleRoom = await db.collection('rooms').findOne();
        console.log('🏠 Sample room:', sampleRoom.room_number, '- device:', sampleRoom.device_id);
      }
      
    } catch (error) {
      console.log('⚠️  Error querying collections (may not exist yet):', error.message);
    }
    
    await mongoose.disconnect();
    console.log('✅ Database test completed successfully');
    return true;
    
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    return false;
  }
};

// Run if called directly
if (require.main === module) {
  connectDB().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { connectDB };