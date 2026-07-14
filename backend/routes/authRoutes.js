const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = 'rk_films_secret_token_key_2026';

// ==========================================
// 🚀 SIGNUP ROUTE
// ==========================================
router.post('/signup', async (req, res) => {
  try {
    const { name, phone, username, password } = req.body;
    
    if (!name || !phone || !username || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required!' });
    }

    let user = await User.findOne({ username: username.trim() });
    if (user) return res.status(400).json({ success: false, message: 'Username already taken!' });

    user = new User({ name, phone, username: username.trim(), password });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, JWT_SECRET, { expiresIn: 36000 }, (err, token) => {
      if (err) throw err;
      res.json({ success: true, token, user: { name: user.name, role: user.role }, message: "Signup Successful!" });
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 🔑 LOGIN ROUTE (With Fixed Admin Bypass)
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required!' });
    }

    const cleanUsername = username.trim();

    // ⭐ STRICT ADMIN HARDCODED BYPASS (Sabse Pehle Check Hoga)
    if (cleanUsername === 'admin' && password === 'rkfilms2026') {
      const payload = { user: { id: 'admin_master_id', role: 'admin' } };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: 36000 });
      return res.json({ 
        success: true, 
        token, 
        user: { name: 'Admin Shivani', role: 'admin' }, 
        message: "Welcome back, Shivani !" 
      });
    }

    // CLIENT CHECK (Agar admin nahi hai toh database mein dhoondho)
    const user = await User.findOne({ username: cleanUsername });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid Credentials!' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid Credentials!' });

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, JWT_SECRET, { expiresIn: 36000 }, (err, token) => {
      if (err) throw err;
      res.json({ success: true, token, user: { name: user.name, role: user.role }, message: `Welcome, ${user.name}!` });
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;