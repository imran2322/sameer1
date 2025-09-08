import mongoose from 'mongoose';
import dns from 'dns';
import dotenv from 'dotenv';

dotenv.config();

const testConnection = async () => {
  try {
    console.log('🔍 Testing MongoDB connection...');
    const mongoURI = process.env.MONGO_URI || '';
    
    // Test DNS resolution
    const hostname = mongoURI.split('@')[1]?.split('/')[0];
    console.log('🔗 Testing DNS resolution for:', hostname);
    
    try {
      const addresses = await dns.promises.resolveSrv(`_mongodb._tcp.${hostname}`);
      console.log('✅ DNS resolution successful:', addresses);
    } catch (dnsError) {
      console.error('❌ DNS resolution failed:', dnsError);
    }

    // Test connection with timeout
    console.log('🔄 Attempting to connect to MongoDB...');
    const timeout = 5000; // 5 seconds timeout
    
    await Promise.race([
      mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: timeout,
        socketTimeoutMS: timeout,
        connectTimeoutMS: timeout
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Connection timeout')), timeout + 1000)
      )
    ]);
    
    console.log('✅ Successfully connected to MongoDB');
    process.exit(0);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('❌ MongoDB connection failed:');
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      // @ts-ignore
      console.error('Error code:', error.code);
      console.error('Full error:', error);
    } else {
      console.error('❌ Unknown error:', error);
    }
    process.exit(1);
  }
};

testConnection();
