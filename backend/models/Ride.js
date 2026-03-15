const { v4: uuidv4 } = require('uuid');

class Ride {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.userId = data.userId;
    this.driverId = data.driverId || null;
    this.type = data.type || 'normal'; // normal, carpool, ride_sharing
    this.status = data.status || 'requested'; // requested, accepted, arrived, started, completed, cancelled
    this.pickupLocation = {
      address: data.pickupLocation?.address || '',
      coordinates: data.pickupLocation?.coordinates || { lat: 0, lng: 0 }
    };
    this.dropoffLocation = {
      address: data.dropoffLocation?.address || '',
      coordinates: data.dropoffLocation?.coordinates || { lat: 0, lng: 0 }
    };
    this.distance = data.distance || 0; // in km
    this.estimatedDuration = data.estimatedDuration || 0; // in minutes
    this.actualDuration = data.actualDuration || 0;
    this.fare = {
      base: data.fare?.base || 0,
      distance: data.fare?.distance || 0,
      time: data.fare?.time || 0,
      surge: data.fare?.surge || 1,
      total: data.fare?.total || 0
    };
    this.paymentMethod = data.paymentMethod || 'wallet'; // wallet, upi, card
    this.paymentStatus = data.paymentStatus || 'pending'; // pending, paid, failed
    this.accessibilityFeatures = {
      wheelchairAccessible: data.accessibilityFeatures?.wheelchairAccessible || false,
      womenOnly: data.accessibilityFeatures?.womenOnly || false,
      largeText: data.accessibilityFeatures?.largeText || false,
      voiceAssistance: data.accessibilityFeatures?.voiceAssistance || false
    };
    this.rating = {
      userRating: data.rating?.userRating || 0,
      driverRating: data.rating?.driverRating || 0,
      userFeedback: data.rating?.userFeedback || '',
      driverFeedback: data.rating?.driverFeedback || ''
    };
    this.timestamps = {
      requested: data.timestamps?.requested || new Date().toISOString(),
      accepted: data.timestamps?.accepted || null,
      arrived: data.timestamps?.arrived || null,
      started: data.timestamps?.started || null,
      completed: data.timestamps?.completed || null,
      cancelled: data.timestamps?.cancelled || null
    };
    this.sosTriggered = data.sosTriggered || false;
    this.emergencyContacts = data.emergencyContacts || [];
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return this;
  }
}

module.exports = Ride;
