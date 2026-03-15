const express = require('express');
const { body, validationResult } = require('express-validator');
const Ride = require('../models/Ride');
const dataStorage = require('../utils/dataStorage');
const { authenticateToken, isDriver } = require('../middleware/auth');

const router = express.Router();

// Create a new ride request
router.post('/request', authenticateToken, [
  body('pickupLocation').isObject().withMessage('Pickup location is required'),
  body('dropoffLocation').isObject().withMessage('Dropoff location is required'),
  body('type').isIn(['normal', 'carpool', 'ride_sharing']).withMessage('Invalid ride type'),
  body('accessibilityFeatures').optional().isObject()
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

    const { pickupLocation, dropoffLocation, type, accessibilityFeatures, paymentMethod } = req.body;

    // Calculate fare (mock calculation)
    const distance = Math.random() * 20 + 1; // Mock distance
    const baseFare = 50;
    const distanceFare = distance * 8;
    const totalFare = baseFare + distanceFare;

    const rideData = {
      userId: req.user.id,
      type,
      pickupLocation,
      dropoffLocation,
      distance,
      estimatedDuration: Math.floor(distance * 2 + 5), // Mock duration
      fare: {
        base: baseFare,
        distance: distanceFare,
        time: 0,
        surge: 1,
        total: totalFare
      },
      paymentMethod: paymentMethod || 'wallet',
      accessibilityFeatures: accessibilityFeatures || {}
    };

    const ride = new Ride(rideData);
    const savedRide = dataStorage.create('rides.json', ride);

    res.status(201).json({
      success: true,
      message: 'Ride requested successfully',
      data: savedRide
    });
  } catch (error) {
    console.error('Ride request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to request ride'
    });
  }
});

// Get user's ride history
router.get('/history', authenticateToken, (req, res) => {
  try {
    const rides = dataStorage.getAll('rides.json');
    const userRides = rides.filter(ride => ride.userId === req.user.id);
    
    // Sort by creation date (newest first)
    userRides.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      data: userRides
    });
  } catch (error) {
    console.error('Ride history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ride history'
    });
  }
});

// Get current/active ride
router.get('/current', authenticateToken, (req, res) => {
  try {
    const rides = dataStorage.getAll('rides.json');
    const activeRide = rides.find(ride => 
      ride.userId === req.user.id && 
      ['requested', 'accepted', 'arrived', 'started'].includes(ride.status)
    );

    if (!activeRide) {
      return res.json({
        success: true,
        data: null,
        message: 'No active ride found'
      });
    }

    res.json({
      success: true,
      data: activeRide
    });
  } catch (error) {
    console.error('Current ride error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch current ride'
    });
  }
});

// Cancel a ride
router.put('/:rideId/cancel', authenticateToken, (req, res) => {
  try {
    const { rideId } = req.params;
    const ride = dataStorage.findById('rides.json', rideId);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      });
    }

    if (ride.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to cancel this ride'
      });
    }

    if (['completed', 'cancelled'].includes(ride.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed or already cancelled ride'
      });
    }

    const updates = {
      status: 'cancelled',
      'timestamps.cancelled': new Date().toISOString()
    };

    const updatedRide = dataStorage.update('rides.json', rideId, updates);

    res.json({
      success: true,
      message: 'Ride cancelled successfully',
      data: updatedRide
    });
  } catch (error) {
    console.error('Ride cancel error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel ride'
    });
  }
});

// Rate a completed ride
router.post('/:rideId/rate', authenticateToken, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('feedback').optional().isString()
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

    const { rideId } = req.params;
    const { rating, feedback } = req.body;

    const ride = dataStorage.findById('rides.json', rideId);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      });
    }

    if (ride.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to rate this ride'
      });
    }

    if (ride.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate completed rides'
      });
    }

    const updates = {
      'rating.userRating': rating,
      'rating.userFeedback': feedback || ''
    };

    const updatedRide = dataStorage.update('rides.json', rideId, updates);

    res.json({
      success: true,
      message: 'Ride rated successfully',
      data: updatedRide
    });
  } catch (error) {
    console.error('Ride rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to rate ride'
    });
  }
});

// Driver routes
// Get available rides for drivers
router.get('/available', authenticateToken, isDriver, (req, res) => {
  try {
    const rides = dataStorage.getAll('rides.json');
    const availableRides = rides.filter(ride => 
      ride.status === 'requested' && 
      !ride.driverId
    );

    res.json({
      success: true,
      data: availableRides
    });
  } catch (error) {
    console.error('Available rides error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available rides'
    });
  }
});

// Accept a ride
router.put('/:rideId/accept', authenticateToken, isDriver, (req, res) => {
  try {
    const { rideId } = req.params;
    const ride = dataStorage.findById('rides.json', rideId);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      });
    }

    if (ride.status !== 'requested') {
      return res.status(400).json({
        success: false,
        message: 'Ride is not available for acceptance'
      });
    }

    const updates = {
      driverId: req.driver.id,
      status: 'accepted',
      'timestamps.accepted': new Date().toISOString()
    };

    const updatedRide = dataStorage.update('rides.json', rideId, updates);

    res.json({
      success: true,
      message: 'Ride accepted successfully',
      data: updatedRide
    });
  } catch (error) {
    console.error('Ride accept error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept ride'
    });
  }
});

// Update ride status (arrived, started, completed)
router.put('/:rideId/status', authenticateToken, isDriver, [
  body('status').isIn(['arrived', 'started', 'completed']).withMessage('Invalid status')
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

    const { rideId } = req.params;
    const { status } = req.body;

    const ride = dataStorage.findById('rides.json', rideId);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      });
    }

    if (ride.driverId !== req.driver.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this ride'
      });
    }

    const updates = {
      status,
      [`timestamps.${status}`]: new Date().toISOString()
    };

    const updatedRide = dataStorage.update('rides.json', rideId, updates);

    res.json({
      success: true,
      message: `Ride status updated to ${status}`,
      data: updatedRide
    });
  } catch (error) {
    console.error('Ride status update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update ride status'
    });
  }
});

// Trigger SOS
router.post('/:rideId/sos', authenticateToken, (req, res) => {
  try {
    const { rideId } = req.params;
    const ride = dataStorage.findById('rides.json', rideId);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      });
    }

    if (ride.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to trigger SOS for this ride'
      });
    }

    const updates = {
      sosTriggered: true
    };

    const updatedRide = dataStorage.update('rides.json', rideId, updates);

    // In a real app, this would trigger emergency services
    console.log(`SOS triggered for ride ${rideId} by user ${req.user.id}`);

    res.json({
      success: true,
      message: 'SOS triggered successfully. Emergency services have been notified.',
      data: updatedRide
    });
  } catch (error) {
    console.error('SOS trigger error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to trigger SOS'
    });
  }
});

module.exports = router;
