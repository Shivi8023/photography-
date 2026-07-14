const mongoose = require('mongoose');

const GallerySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  folderName: { type: String, required: true, default: 'General' }, // 👈 Kis folder ki photos hain
  photos: [{ type: String }] // Isme images ke path save honge (e.g., /uploads/photo.jpg)
}, { timestamps: true });

module.exports = mongoose.model('Gallery', GallerySchema);