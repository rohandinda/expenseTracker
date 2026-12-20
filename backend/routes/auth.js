const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs"); // ADD THIS
const User = require("../models/user");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "fallback_secret", {
    expiresIn: "30d",
  });
};

// Register new user - FIXED VERSION
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    console.log('🔐 Register attempt:', { username, email });

    // Check if user exists
    const userExists = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (userExists) {
      console.log('🔐 User already exists');
      return res.status(400).json({ error: "User already exists with this email or username" });
    }

    // TEMPORARY FIX: Hash password manually to avoid middleware issues
    console.log('🔐 Hashing password...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user with pre-hashed password
    console.log('🔐 Creating user...');
    const user = await User.create({
      username,
      email,
      password: hashedPassword, // Use pre-hashed password
    });

    console.log('🔐 User created successfully:', user._id);

    res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      token: generateToken(user._id),
    });

  } catch (error) {
    console.error('🔐 Registration error:', error);
    
    // Better error messages
    let errorMessage = 'Registration failed';
    if (error.code === 11000) {
      errorMessage = 'User already exists with this email or username';
    } else if (error.name === 'ValidationError') {
      errorMessage = Object.values(error.errors).map(err => err.message).join(', ');
    }
    
    res.status(400).json({ error: errorMessage });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Login attempt received:', req.body);
    
    const { email, password } = req.body;

    // Check if email and password are provided
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    // Check for user email
    const user = await User.findOne({ email });
    console.log('🔐 User found:', user ? user.email : 'No user found');

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // DIRECT password comparison to avoid method issues
    console.log('🔐 Comparing passwords...');
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    console.log('🔐 Password match:', isPasswordMatch);

    if (isPasswordMatch) {
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ error: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('🔐 Login route error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get user profile
router.get('/profile', protect, async (req, res) => {
  try {
    res.json({
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email
    });
  } catch (error) {
    console.error('🔐 Profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;