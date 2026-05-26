const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  gmail: {
    type: String,
    required: false
  },
  numPeople: {
    type: Number,
    required: false,
    min: 1
  },
  note: {
    type: String,
    required: false,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'payment_pending', 'rejected', 'paid'],
    default: 'pending'
  },
  pidx: {
    type: String,
    required: false
  },
  esewa: {
    pid: { type: String },
    amt: { type: String },
    verified: { type: Boolean, default: false }
  },
  purchaseOrderId: {
    type: String,
    required: false
  },
  paymentUrl: {
    type: String,
    required: false
  },
  bookedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Booking', bookingSchema);