const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Models
const Inquiry = require('../models/Inquiry');
const Quotation = require('../models/Quotation');
const Booking = require('../models/Booking');
const Contact = require('../models/Contact');
const Gallery = require('../models/Gallery');
const Feedback = require("../models/Feedback");
// ⚙️ Multer Disk Storage Engine Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Database temporary disk destination
  },
  filename: function (req, file, cb) {
    // Generates unique string file name to avoid overlaps
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// ==========================================
// 📷 MULTIPLE PICTURE FILE UPLOAD ROUTING
// ==========================================

// CLIENT: FETCH MY PERSONAL GALLERY FOLDERS
router.get('/my-gallery', auth, async (req, res) => {
  try {
    const galleries = await Gallery.find({ user: req.user.id });
    res.json({ success: true, galleries });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 🛠️ ADMIN: MULTIPLE PHOTO FILE UPLOAD ACTION
router.post('/admin/upload-bulk', auth, upload.array('photos', 50), async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access Denied!' });
    }

    const { userId, folderName } = req.body;
    if (!userId || !folderName || !req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Required specifications or pictures missing!' });
    }

    // Capture file path strings relative to host server
    const uploadedPaths = req.files.map(file => `http://localhost:5000/uploads/${file.filename}`);

    // Check if folder name match blocks already exist inside target user file
    let gallery = await Gallery.findOne({ user: userId, folderName: folderName.trim() });
    
    if (!gallery) {
      gallery = new Gallery({
        user: userId,
        folderName: folderName.trim(),
        photos: uploadedPaths
      });
    } else {
      gallery.photos.push(...uploadedPaths);
    }
    
    await gallery.save();

    const io = req.app.get('socketio');
    if (io) io.emit('adminAlert');

    res.json({ success: true, message: `Successfully structured & pushed ${req.files.length} photos into '${folderName}' folder!` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// CORE STUDIO PIPELINES (Inquiry, Quotations)
// ==========================================

router.post('/inquiry', auth, async (req, res) => {
  try {
    const { eventType, eventDate, location, budget, requirements } = req.body;
    if (!eventType || !eventDate || !location || !budget) {
      return res.status(400).json({ success: false, message: "Required fields are missing!" });
    }
    const newInquiry = new Inquiry({ user: req.user.id, eventType, eventDate, location, budget: Number(budget), requirements });
    await newInquiry.save();
    const io = req.app.get('socketio');
    if (io) io.emit('adminAlert');
    res.status(201).json({ success: true, inquiry: newInquiry });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/my-inquiries', auth, async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, inquiries });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/my-quotations', auth, async (req, res) => {
  try {
    const quotations = await Quotation.find({ user: req.user.id }).populate('inquiry').sort({ createdAt: -1 });
    res.json({ success: true, quotations });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/quotation-action/:id', auth, async (req, res) => {
  try {
    const { action } = req.body;
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ success: false, message: 'Quotation not found' });
    quotation.status = action === 'Accept' ? 'Accepted' : 'Rejected';
    await quotation.save();
    const inquiry = await Inquiry.findById(quotation.inquiry);
    if (inquiry) { inquiry.status = action === 'Accept' ? 'Confirmed' : 'Rejected'; await inquiry.save(); }
    if (action === 'Accept') {
      const booking = new Booking({ user: quotation.user, inquiry: quotation.inquiry, quotation: quotation._id, status: 'Confirmed' });
      await booking.save();
    }
    const io = req.app.get('socketio');
    if (io) io.emit('adminAlert');
    res.json({ success: true, message: `Quotation updated to ${action}` });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/admin/inquiries', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Access Denied!' });
    const inquiries = await Inquiry.find().populate('user', 'name phone').sort({ createdAt: -1 });
    res.json({ success: true, inquiries });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/admin/quotation', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Access Denied!' });
    const { inquiryId, userId, services, totalAmount, adminNotes } = req.body;
    const quotation = new Quotation({ inquiry: inquiryId, user: userId, services, totalAmount, adminNotes, status: 'Pending' });
    await quotation.save();
    await Inquiry.findByIdAndUpdate(inquiryId, { status: 'Quotation Sent' });
    const io = req.app.get('socketio');
    if (io) io.emit('adminAlert');
    res.json({ success: true, quotation });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const newContact = new Contact({ name, email, message });
    await newContact.save();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});


//feedback
// ==========================================
// ⭐ CUSTOMER FEEDBACK
// ==========================================

// Client Submit Feedback
router.post("/feedback", auth, async (req, res) => {
  try {
    const { rating, message } = req.body;

    if (!rating) {
      return res.status(400).json({
        success: false,
        message: "Rating is required."
      });
    }

    // Optional: Ek user sirf ek feedback de
    const existingFeedback = await Feedback.findOne({
      user: req.user.id
    });

    if (existingFeedback) {
      existingFeedback.rating = rating;
      existingFeedback.message = message;
      await existingFeedback.save();

      return res.json({
        success: true,
        message: "Feedback updated successfully."
      });
    }

    const feedback = new Feedback({
      user: req.user.id,
      rating,
      message
    });

    await feedback.save();

    res.json({
      success: true,
      message: "Feedback submitted successfully."
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});


// ==========================================
// ⭐ ADMIN VIEW ALL FEEDBACKS
// ==========================================

router.get("/admin/feedbacks", auth, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access Denied!"
      });
    }

    const feedbacks = await Feedback.find()
      .populate("user", "name phone")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      feedbacks
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
});
module.exports = router;