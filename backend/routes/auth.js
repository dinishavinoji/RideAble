const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const dataStorage = require('../utils/dataStorage');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').isMobilePhone().withMessage('Valid phone number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['user', 'driver']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, phone, password, role = 'user' } = req.body;

    // Check if user already exists
    const existingUser = dataStorage.findByField('users.json', 'email', email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create new user
    const user = new User({ name, email, phone, password, role });
    await user.hashPassword();

    console.log('User before saving:', { ...user, password: user.password ? 'HASHED' : 'MISSING' });

    // Save user (save the full user object with password, not the JSON version)
    const userToSave = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      password: user.password, // Include the hashed password
      role: user.role,
      isActive: user.isActive,
      preferences: user.preferences,
      wallet: user.wallet,
      emergencyContacts: user.emergencyContacts,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    console.log('User data to save:', { ...userToSave, password: userToSave.password ? 'HASHED' : 'MISSING' });
    
    const savedUser = dataStorage.create('users.json', userToSave);

    // Generate JWT token
    const token = jwt.sign(
      { id: savedUser.id, email: savedUser.email, role: savedUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: savedUser.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = dataStorage.findByField('users.json', 'email', email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials - password not found'
      });
    }
    
    const userInstance = new User(user);
    const isPasswordValid = await userInstance.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userInstance.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, (req, res) => {
  try {
    const user = dataStorage.findById('users.json', req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userInstance = new User(user);
    res.json({
      success: true,
      data: userInstance.toJSON()
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required')
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, phone, preferences } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (preferences) updates.preferences = preferences;

    const updatedUser = dataStorage.update('users.json', req.user.id, updates);
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userInstance = new User(updatedUser);
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: userInstance.toJSON()
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Logout
router.post('/logout', authenticateToken, (req, res) => {
  try {
    // In a real application, you might want to blacklist the token
    // For now, we'll just return success since the frontend handles token removal
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

// Add money to wallet
router.post('/wallet/add', authenticateToken, [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be at least 1')
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { amount } = req.body;
    const user = dataStorage.findById('users.json', req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const newBalance = user.wallet.balance + amount;
    const transaction = {
      id: require('uuid').v4(),
      type: 'credit',
      amount,
      description: 'Wallet top-up',
      timestamp: new Date().toISOString()
    };

    const updates = {
      'wallet.balance': newBalance,
      'wallet.transactions': [...user.wallet.transactions, transaction]
    };

    const updatedUser = dataStorage.update('users.json', req.user.id, updates);
    const userInstance = new User(updatedUser);

    res.json({
      success: true,
      message: 'Money added to wallet successfully',
      data: {
        balance: newBalance,
        transaction
      }
    });
  } catch (error) {
    console.error('Wallet add error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add money to wallet'
    });
  }
});

module.exports = router;
