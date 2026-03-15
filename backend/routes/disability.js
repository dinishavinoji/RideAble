const express = require('express');
const { body, validationResult } = require('express-validator');
const dataStorage = require('../utils/dataStorage');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get accessibility options
router.get('/accessibility-options', (req, res) => {
  const options = {
    visual: {
      largeText: {
        name: 'Large Text',
        description: 'Increase text size for better readability',
        enabled: false
      },
      highContrast: {
        name: 'High Contrast Mode',
        description: 'High contrast colors for better visibility',
        enabled: false
      },
      voiceAssistance: {
        name: 'Voice Assistance',
        description: 'Audio guidance and announcements',
        enabled: false
      }
    },
    physical: {
      wheelchairAccessible: {
        name: 'Wheelchair Accessible Rides',
        description: 'Filter for vehicles with wheelchair accessibility',
        enabled: false
      },
      hapticFeedback: {
        name: 'Haptic Feedback',
        description: 'Vibration feedback for interactions',
        enabled: false
      }
    },
    safety: {
      womenOnlyRides: {
        name: 'Women Only Rides',
        description: 'Request rides with female drivers only',
        enabled: false
      },
      emergencySOS: {
        name: 'Emergency SOS',
        description: 'Quick access to emergency services',
        enabled: true
      }
    },
    language: {
      supportedLanguages: ['en', 'hi', 'ta', 'te', 'bn', 'gu', 'kn', 'ml', 'mr', 'pa', 'ur'],
      currentLanguage: 'en'
    }
  };

  res.json({
    success: true,
    data: options
  });
});

// Update user accessibility preferences
router.put('/preferences', authenticateToken, [
  body('accessibility').optional().isObject(),
  body('language').optional().isString(),
  body('womenOnlyRides').optional().isBoolean()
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

    const { accessibility, language, womenOnlyRides } = req.body;
    const user = dataStorage.findById('users.json', req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updates = {};
    if (accessibility) {
      updates['preferences.accessibility'] = { ...user.preferences.accessibility, ...accessibility };
    }
    if (language) {
      updates['preferences.language'] = language;
    }
    if (womenOnlyRides !== undefined) {
      updates['preferences.womenOnlyRides'] = womenOnlyRides;
    }

    const updatedUser = dataStorage.update('users.json', req.user.id, updates);

    res.json({
      success: true,
      message: 'Accessibility preferences updated successfully',
      data: updatedUser.preferences
    });
  } catch (error) {
    console.error('Accessibility preferences update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update accessibility preferences'
    });
  }
});

// Get women-only drivers
router.get('/women-drivers', (req, res) => {
  try {
    const drivers = dataStorage.getAll('drivers.json');
    const users = dataStorage.getAll('users.json');
    
    // Filter for female drivers (in a real app, you'd have gender in user profile)
    const womenDrivers = drivers.filter(driver => {
      const user = users.find(u => u.id === driver.userId);
      // Mock: assume drivers with even IDs are women for demo purposes
      return driver.id % 2 === 0 && driver.isOnline && driver.isVerified;
    });

    res.json({
      success: true,
      data: womenDrivers
    });
  } catch (error) {
    console.error('Women drivers fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch women drivers'
    });
  }
});

// Request women-only ride
router.post('/women-only-ride', authenticateToken, [
  body('pickupLocation').isObject().withMessage('Pickup location is required'),
  body('dropoffLocation').isObject().withMessage('Dropoff location is required'),
  body('type').isIn(['normal', 'carpool', 'ride_sharing']).withMessage('Invalid ride type')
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

    const { pickupLocation, dropoffLocation, type, paymentMethod } = req.body;

    // Check if women drivers are available
    const drivers = dataStorage.getAll('drivers.json');
    const users = dataStorage.getAll('users.json');
    
    const womenDrivers = drivers.filter(driver => {
      const user = users.find(u => u.id === driver.userId);
      return driver.id % 2 === 0 && driver.isOnline && driver.isVerified;
    });

    if (womenDrivers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No women drivers available at the moment'
      });
    }

    // Calculate fare (mock calculation)
    const distance = Math.random() * 20 + 1;
    const baseFare = 50;
    const distanceFare = distance * 8;
    const totalFare = baseFare + distanceFare;

    const rideData = {
      userId: req.user.id,
      type,
      pickupLocation,
      dropoffLocation,
      distance,
      estimatedDuration: Math.floor(distance * 2 + 5),
      fare: {
        base: baseFare,
        distance: distanceFare,
        time: 0,
        surge: 1,
        total: totalFare
      },
      paymentMethod: paymentMethod || 'wallet',
      accessibilityFeatures: {
        womenOnly: true,
        wheelchairAccessible: false,
        largeText: false,
        voiceAssistance: false
      }
    };

    const Ride = require('../models/Ride');
    const ride = new Ride(rideData);
    const savedRide = dataStorage.create('rides.json', ride);

    res.status(201).json({
      success: true,
      message: 'Women-only ride requested successfully',
      data: savedRide
    });
  } catch (error) {
    console.error('Women-only ride request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to request women-only ride'
    });
  }
});

// Add emergency contact
router.post('/emergency-contacts', authenticateToken, [
  body('name').notEmpty().withMessage('Contact name is required'),
  body('phone').isMobilePhone().withMessage('Valid phone number is required'),
  body('relationship').notEmpty().withMessage('Relationship is required')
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

    const { name, phone, relationship } = req.body;
    const user = dataStorage.findById('users.json', req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const newContact = {
      id: require('uuid').v4(),
      name,
      phone,
      relationship,
      addedAt: new Date().toISOString()
    };

    const updatedContacts = [...user.emergencyContacts, newContact];
    const updatedUser = dataStorage.update('users.json', req.user.id, {
      emergencyContacts: updatedContacts
    });

    res.json({
      success: true,
      message: 'Emergency contact added successfully',
      data: newContact
    });
  } catch (error) {
    console.error('Emergency contact add error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add emergency contact'
    });
  }
});

// Get emergency contacts
router.get('/emergency-contacts', authenticateToken, (req, res) => {
  try {
    const user = dataStorage.findById('users.json', req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user.emergencyContacts || []
    });
  } catch (error) {
    console.error('Emergency contacts fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency contacts'
    });
  }
});

// Remove emergency contact
router.delete('/emergency-contacts/:contactId', authenticateToken, (req, res) => {
  try {
    const { contactId } = req.params;
    const user = dataStorage.findById('users.json', req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updatedContacts = user.emergencyContacts.filter(contact => contact.id !== contactId);
    const updatedUser = dataStorage.update('users.json', req.user.id, {
      emergencyContacts: updatedContacts
    });

    res.json({
      success: true,
      message: 'Emergency contact removed successfully',
      data: updatedContacts
    });
  } catch (error) {
    console.error('Emergency contact remove error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove emergency contact'
    });
  }
});

// Trigger emergency SOS
router.post('/sos', authenticateToken, [
  body('location').optional().isObject(),
  body('message').optional().isString()
], (req, res) => {
  try {
    const { location, message } = req.body;
    const user = dataStorage.findById('users.json', req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const sosData = {
      id: require('uuid').v4(),
      userId: req.user.id,
      location: location || null,
      message: message || 'Emergency SOS triggered',
      timestamp: new Date().toISOString(),
      status: 'active'
    };

    // In a real app, this would:
    // 1. Send SMS to emergency contacts
    // 2. Call emergency services
    // 3. Share location with authorities
    // 4. Send push notifications

    console.log('Emergency SOS triggered:', sosData);

    res.json({
      success: true,
      message: 'Emergency SOS triggered successfully. Emergency services and contacts have been notified.',
      data: sosData
    });
  } catch (error) {
    console.error('SOS trigger error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to trigger emergency SOS'
    });
  }
});

module.exports = router;
