import express, { Request, Response } from 'express';
import Booking from '../models/Booking';
import { adminAuth } from '../middleware/auth';

const router = express.Router();

// Get all paid bookings - protected route
router.get('/bookings', adminAuth, async (req: Request, res: Response) => {
  try {
    const bookings = await Booking.find({ status: { $in: ['paid', 'pending'] } }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching paid bookings:', error);
    res.status(500).json({ error: 'Failed to fetch paid bookings' });
  }
});

export default router;
