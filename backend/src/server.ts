import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import orderRoutes from './routes/order';
import adminRoutes from './routes/admin';

dotenv.config();

// Debug: Check if environment variables are loaded
console.log('Environment Variables Loaded:');
console.log('RAZORPAY_KEY_ID:', process.env.RAZORPAY_KEY_ID ? '*****' : 'Not found');
console.log('MONGO_URI:', process.env.MONGO_URI ? '*****' : 'Not found');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api', orderRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
