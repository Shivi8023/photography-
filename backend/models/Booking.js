const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  inquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Inquiry', required: true },
  quotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation', required: true },
  status: { type: String, enum: ['Confirmed', 'Completed'], default: 'Confirmed' }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);