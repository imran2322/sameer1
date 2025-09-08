import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
  name: string;
  email: string;
  phone: string;
  exam: string;
  paymentOption: string;
  orderId: string;
  paymentId?: string;
  status: 'pending' | 'paid';
}

const BookingSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  exam: { type: String, required: true },
  paymentOption: { type: String, required: true },
  orderId: { type: String, required: true, unique: true },
  paymentId: { type: String },
  status: { type: String, enum: ['pending', 'paid'], required: true },
}, { timestamps: true });

export default mongoose.model<IBooking>('Booking', BookingSchema);
