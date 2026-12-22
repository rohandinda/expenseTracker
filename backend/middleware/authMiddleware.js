const jwt = require('jsonwebtoken');
const User = require('../models/user');

const protect = async (req, res, next) => {
  let token;

  console.log('🛡️  Auth Middleware - Headers:', req.headers);
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];
      console.log('🛡️  Token received:', token);

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      console.log('🛡️  Token decoded:', decoded);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');
      console.log('🛡️  User found:', req.user ? req.user._id : 'No user');
      
      next();
    } catch (error) {
      console.error('🛡️  Token verification failed:', error.message);
      res.status(401).json({ error: 'Not authorized, token failed' });
    }
  } else {
    console.log('🛡️  No token found in headers');
    res.status(401).json({ error: 'Not authorized, no token' });
  }
};

module.exports = { protect };