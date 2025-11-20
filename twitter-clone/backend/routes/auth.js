const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, name, password } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, name, password: hashedPassword });
    
    await user.save();
    
    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET || 'your-secret-key');
    res.status(201).json({ token, user: { email: user.email, name: user.name } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET || 'your-secret-key');
    res.json({ token, user: { email: user.email, name: user.name } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;