const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const registerUser = async (req, res, next) => {
  const { name, username, email, password } = req.body;
  const fullName = (name || username || '').trim();
  const userEmail = (email || '').trim().toLowerCase();

  if (!fullName) {
    return res.status(400).json({
      success: false,
      message: 'Full name is required.',
      code: 'VALIDATION_ERROR'
    });
  }

  if (!userEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.',
      code: 'VALIDATION_ERROR'
    });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
      code: 'VALIDATION_ERROR'
    });
  }

  try {
    const existingEmail = await User.findOne({ email: userEmail });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
        code: 'EMAIL_ALREADY_EXISTS'
      });
    }

    const uname = (username || fullName).trim();
    const existingUsername = await User.findOne({ username: uname });
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'Username is already taken.',
        code: 'USERNAME_TAKEN'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name: fullName,
      username: uname,
      email: userEmail,
      password: hashedPassword,
    });

    await user.save();

    const payload = { id: user._id, email: user.email };
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'supersecretlegalmitrakey',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

const loginUser = async (req, res, next) => {
  const { email, password } = req.body;
  const userEmail = (email || '').trim().toLowerCase();

  if (!userEmail || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password.',
      code: 'VALIDATION_ERROR'
    });
  }

  try {
    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const payload = { id: user._id, email: user.email };
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'supersecretlegalmitrakey',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name || user.username,
        username: user.username,
        email: user.email,
      },
      data: {
        token,
        user: {
          id: user._id,
          name: user.name || user.username,
          username: user.username,
          email: user.email,
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name || user.username,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};
