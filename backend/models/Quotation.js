const mongoose = require('mongoose');

const QuotationSchema = new mongoose.Schema({
  inquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Inquiry', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  services: [{
    serviceName: { type: String, required: true },
    cost: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  adminNotes: { type: String },
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Quotation', QuotationSchema);