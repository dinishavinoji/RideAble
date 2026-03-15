const express = require('express');
const { body, validationResult } = require('express-validator');
const dataStorage = require('../utils/dataStorage');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Admin dashboard stats
router.get('/dashboard', authenticateToken, authorizeRoles('admin'), (req, res) => {
  try {
    const users = dataStorage.getAll('users.json');
    const drivers = dataStorage.getAll('drivers.json');
    const rides = dataStorage.getAll('rides.json');
    const payments = dataStorage.getAll('payments.json');

    const stats = {
      users: {
        total: users.length,
        active: users.filter(u => u.isActive).length,
        drivers: users.filter(u => u.role === 'driver').length
      },
      drivers: {
        total: drivers.length,
        verified: drivers.filter(d => d.isVerified).length,
        online: drivers.filter(d => d.isOnline).length,
        membershipPlans: {
          basic: drivers.filter(d => d.membershipPlan === 'basic').length,
          premium: drivers.filter(d => d.membershipPlan === 'premium').length,
          pro: drivers.filter(d => d.membershipPlan === 'pro').length
        }
      },
      rides: {
        total: rides.length,
        completed: rides.filter(r => r.status === 'completed').length,
        cancelled: rides.filter(r => r.status === 'cancelled').length,
        active: rides.filter(r => ['requested', 'accepted', 'arrived', 'started'].includes(r.status)).length,
        types: {
          normal: rides.filter(r => r.type === 'normal').length,
          carpool: rides.filter(r => r.type === 'carpool').length,
          rideSharing: rides.filter(r => r.type === 'ride_sharing').length
        }
      },
      payments: {
        total: payments.length,
        completed: payments.filter(p => p.status === 'completed').length,
        pending: payments.filter(p => p.status === 'pending').length,
        totalAmount: payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0)
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data'
    });
  }
});

// Get all users
router.get('/users', authenticateToken, authorizeRoles('admin'), (req, res) => {
  try {
    const users = dataStorage.getAll('users.json');
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    res.json({
      success: true,
      data: usersWithoutPasswords
    });
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
});

// Get all drivers
router.get('/drivers', authenticateToken, authorizeRoles('admin'), (req, res) => {
  try {
    const drivers = dataStorage.getAll('drivers.json');
    const users = dataStorage.getAll('users.json');

    const driversWithUserInfo = drivers.map(driver => {
      const user = users.find(u => u.id === driver.userId);
      return {
        ...driver,
        userInfo: user ? {
          name: user.name,
          email: user.email,
          phone: user.phone
        } : null
      };
    });

    res.json({
      success: true,
      data: driversWithUserInfo
    });
  } catch (error) {
    console.error('Admin drivers fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch drivers'
    });
  }
});

// Verify driver
router.put('/drivers/:driverId/verify', authenticateToken, authorizeRoles('admin'), [
  body('isVerified').isBoolean().withMessage('isVerified must be a boolean')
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

    const { driverId } = req.params;
    const { isVerified } = req.body;

    const driver = dataStorage.findById('drivers.json', driverId);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    const updatedDriver = dataStorage.update('drivers.json', driverId, { isVerified });

    res.json({
      success: true,
      message: `Driver ${isVerified ? 'verified' : 'unverified'} successfully`,
      data: updatedDriver
    });
  } catch (error) {
    console.error('Driver verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update driver verification status'
    });
  }
});

// Get all rides
router.get('/rides', authenticateToken, authorizeRoles('admin'), (req, res) => {
  try {
    const rides = dataStorage.getAll('rides.json');
    const users = dataStorage.getAll('users.json');
    const drivers = dataStorage.getAll('drivers.json');

    const ridesWithDetails = rides.map(ride => {
      const user = users.find(u => u.id === ride.userId);
      const driver = drivers.find(d => d.id === ride.driverId);
      
      return {
        ...ride,
        userInfo: user ? {
          name: user.name,
          email: user.email,
          phone: user.phone
        } : null,
        driverInfo: driver ? {
          name: users.find(u => u.id === driver.userId)?.name,
          vehicle: driver.vehicleDetails
        } : null
      };
    });

    res.json({
      success: true,
      data: ridesWithDetails
    });
  } catch (error) {
    console.error('Admin rides fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rides'
    });
  }
});

// Get all payments
router.get('/payments', authenticateToken, authorizeRoles('admin'), (req, res) => {
  try {
    const payments = dataStorage.getAll('payments.json');
    const users = dataStorage.getAll('users.json');
    const rides = dataStorage.getAll('rides.json');

    const paymentsWithDetails = payments.map(payment => {
      const user = users.find(u => u.id === payment.userId);
      const ride = rides.find(r => r.id === payment.rideId);
      
      return {
        ...payment,
        userInfo: user ? {
          name: user.name,
          email: user.email
        } : null,
        rideInfo: ride ? {
          pickup: ride.pickupLocation.address,
          dropoff: ride.dropoffLocation.address,
          distance: ride.distance
        } : null
      };
    });

    res.json({
      success: true,
      data: paymentsWithDetails
    });
  } catch (error) {
    console.error('Admin payments fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments'
    });
  }
});

// Process refund
router.put('/payments/:paymentId/refund', authenticateToken, authorizeRoles('admin'), [
  body('status').isIn(['refunded', 'refund_rejected']).withMessage('Invalid refund status')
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

    const { paymentId } = req.params;
    const { status } = req.body;

    const payment = dataStorage.findById('payments.json', paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    const updatedPayment = dataStorage.update('payments.json', paymentId, { status });

    // If refunded, add money back to user's wallet
    if (status === 'refunded' && payment.method === 'wallet') {
      const user = dataStorage.findById('users.json', payment.userId);
      if (user) {
        const newBalance = user.wallet.balance + payment.amount;
        const transaction = {
          id: require('uuid').v4(),
          type: 'credit',
          amount: payment.amount,
          description: `Refund for payment ${paymentId}`,
          timestamp: new Date().toISOString()
        };

        dataStorage.update('users.json', payment.userId, {
          'wallet.balance': newBalance,
          'wallet.transactions': [...user.wallet.transactions, transaction]
        });
      }
    }

    res.json({
      success: true,
      message: `Payment ${status} successfully`,
      data: updatedPayment
    });
  } catch (error) {
    console.error('Payment refund error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process refund'
    });
  }
});

// Suspend/activate user
router.put('/users/:userId/status', authenticateToken, authorizeRoles('admin'), [
  body('isActive').isBoolean().withMessage('isActive must be a boolean')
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

    const { userId } = req.params;
    const { isActive } = req.body;

    const user = dataStorage.findById('users.json', userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updatedUser = dataStorage.update('users.json', userId, { isActive });

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'suspended'} successfully`,
      data: updatedUser
    });
  } catch (error) {
    console.error('User status update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
});

module.exports = router;
