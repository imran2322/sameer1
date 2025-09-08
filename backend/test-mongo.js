const { MongoClient } = require('mongodb');
require('dotenv').config();

async function testConnection() {
  const uri = process.env.MONGO_URI;
  const client = new MongoClient(uri, {
    connectTimeoutMS: 5000,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 5000,
  });

  try {
    console.log('🔄 Attempting to connect to MongoDB...');
    console.log('Connection string:', uri.split('@')[1]?.split('/')[0]);
    
    await client.connect();
    console.log('✅ Successfully connected to MongoDB');
    
    // List all databases to verify connection
    const adminDb = client.db().admin();
    const databases = await adminDb.listDatabases();
    console.log('Available databases:');
    databases.databases.forEach(db => console.log(`- ${db.name}`));
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error('Error:', error.message);
    console.error('Error code:', error.code);
    console.error('Error stack:', error.stack);
    process.exit(1);
  } finally {
    await client.close();
    process.exit(0);
  }
}

testConnection();
