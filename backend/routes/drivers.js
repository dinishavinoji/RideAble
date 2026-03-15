const express = require('express');
const { body, validationResult } = require('express-validator');
const Driver = require('../models/Driver');
const dataStorage = require('../utils/dataStorage');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Driver registration/onboarding
router.post('/register', authenticateToken, authorizeRoles('user'), [
  body('licenseNumber').notEmpty().withMessage('License number is required'),
  body('licenseExpiry').isISO8601().withMessage('Valid license expiry date is required'),
  body('vehicleDetails.make').notEmpty().withMessage('Vehicle make is required'),
  body('vehicleDetails.model').notEmpty().withMessage('Vehicle model is required'),
  body('vehicleDetails.year').isInt({ min: 2000, max: new Date().getFullYear() }).withMessage('Valid vehicle year is required'),
  body('vehicleDetails.plateNumber').notEmpty().withMessage('Vehicle plate number is required')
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

    // Check if user is already a driver
    const existingDriver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: 'User is already registered as a driver'
      });
    }

    const driverData = {
      userId: req.user.id,
      ...req.body
    };

    const driver = new Driver(driverData);
    const savedDriver = dataStorage.create('drivers.json', driver);

    // Update user role to driver
    dataStorage.update('users.json', req.user.id, { role: 'driver' });

    res.status(201).json({
      success: true,
      message: 'Driver registration successful',
      data: savedDriver
    });
  } catch (error) {
    console.error('Driver registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Driver registration failed'
    });
  }
});

// Get driver profile
router.get('/profile', authenticateToken, (req, res) => {
  try {
    const driver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    res.json({
      success: true,
      data: driver
    });
  } catch (error) {
    console.error('Driver profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch driver profile'
    });
  }
});

// Update driver profile
router.put('/profile', authenticateToken, (req, res) => {
  try {
    const driver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const updatedDriver = dataStorage.update('drivers.json', driver.id, req.body);

    res.json({
      success: true,
      message: 'Driver profile updated successfully',
      data: updatedDriver
    });
  } catch (error) {
    console.error('Driver profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update driver profile'
    });
  }
});

// Get membership plans
router.get('/membership-plans', (req, res) => {
  const plans = [
    {
      id: 'basic',
      name: 'Basic',
      price: 0,
      features: [
        'Basic ride requests',
        'Standard support',
        'Basic analytics'
      ],
      commission: 0.20 // 20% commission
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 299,
      features: [
        'Priority ride requests',
        'Premium support',
        'Advanced analytics',
        'Lower commission (15%)',
        'Bonus incentives'
      ],
      commission: 0.15 // 15% commission
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 599,
      features: [
        'Highest priority requests',
        '24/7 dedicated support',
        'Full analytics dashboard',
        'Lowest commission (10%)',
        'Maximum bonus incentives',
        'Exclusive driver events'
      ],
      commission: 0.10 // 10% commission
    }
  ];

  res.json({
    success: true,
    data: plans
  });
});

// Update membership plan
router.put('/membership-plan', authenticateToken, [
  body('plan').isIn(['basic', 'premium', 'pro']).withMessage('Invalid membership plan')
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

    const { plan } = req.body;
    const driver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
    
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const updatedDriver = dataStorage.update('drivers.json', driver.id, { membershipPlan: plan });

    res.json({
      success: true,
      message: 'Membership plan updated successfully',
      data: updatedDriver
    });
  } catch (error) {
    console.error('Membership plan update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update membership plan'
    });
  }
});

// Get earnings dashboard
router.get('/earnings', authenticateToken, (req, res) => {
  try {
    const driver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    // Calculate earnings from rides
    const rides = dataStorage.getAll('rides.json');
    const driverRides = rides.filter(ride => 
      ride.driverId === driver.id && ride.status === 'completed'
    );

    const totalEarnings = driverRides.reduce((sum, ride) => sum + ride.fare.total, 0);
    const todayEarnings = driverRides
      .filter(ride => {
        const rideDate = new Date(ride.timestamps.completed);
        const today = new Date();
        return rideDate.toDateString() === today.toDateString();
      })
      .reduce((sum, ride) => sum + ride.fare.total, 0);

    const weeklyEarnings = driverRides
      .filter(ride => {
        const rideDate = new Date(ride.timestamps.completed);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return rideDate >= weekAgo;
      })
      .reduce((sum, ride) => sum + ride.fare.total, 0);

    const monthlyEarnings = driverRides
      .filter(ride => {
        const rideDate = new Date(ride.timestamps.completed);
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return rideDate >= monthAgo;
      })
      .reduce((sum, ride) => sum + ride.fare.total, 0);

    const earningsData = {
      total: totalEarnings,
      today: todayEarnings,
      weekly: weeklyEarnings,
      monthly: monthlyEarnings,
      totalRides: driverRides.length,
      averageRating: driver.rating,
      membershipPlan: driver.membershipPlan
    };

    res.json({
      success: true,
      data: earningsData
    });
  } catch (error) {
    console.error('Earnings fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch earnings data'
    });
  }
});

// Toggle driver online/offline status
router.put('/status', authenticateToken, [
  body('isOnline').isBoolean().withMessage('isOnline must be a boolean')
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

    const { isOnline, currentLocation } = req.body;
    const driver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
    
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const updates = { isOnline };
    if (currentLocation) {
      updates.currentLocation = currentLocation;
    }

    const updatedDriver = dataStorage.update('drivers.json', driver.id, updates);

    res.json({
      success: true,
      message: `Driver status updated to ${isOnline ? 'online' : 'offline'}`,
      data: updatedDriver
    });
  } catch (error) {
    console.error('Driver status update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update driver status'
    });
  }
});

// Get driver's ride history
router.get('/rides', authenticateToken, (req, res) => {
  try {
    const driver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const rides = dataStorage.getAll('rides.json');
    const driverRides = rides.filter(ride => ride.driverId === driver.id);
    
    // Sort by creation date (newest first)
    driverRides.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      data: driverRides
    });
  } catch (error) {
    console.error('Driver rides error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch driver rides'
    });
  }
});

module.exports = router;
