const mongoose = require('mongoose');

const InquirySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  eventType: { type: String, required: true },
  eventDate: { type: Date, required: true },
  location: { type: String, required: true },
  budget: { type: Number, required: true },
  requirements: { type: String },
  status: { 
    type: String, 
    enum: ['Inquiry Submitted', 'Quotation Sent', 'Accepted', 'Rejected', 'Confirmed', 'Completed'], 
    default: 'Inquiry Submitted' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Inquiry', InquirySchema);