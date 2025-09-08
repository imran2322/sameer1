import dotenv from 'dotenv';
import connectDB from './config/db';

// Load environment variables
dotenv.config();

const testConnection = async () => {
  try {
    await connectDB();
    console.log('MongoDB connection test successful');
  } catch (error) {
    console.error('MongoDB connection test failed:', error);
  }
};

testConnection();
