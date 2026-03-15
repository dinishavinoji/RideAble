const { v4: uuidv4 } = require('uuid');

class Driver {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.userId = data.userId;
    this.licenseNumber = data.licenseNumber;
    this.licenseExpiry = data.licenseExpiry;
    this.vehicleDetails = {
      make: data.vehicleDetails?.make || '',
      model: data.vehicleDetails?.model || '',
      year: data.vehicleDetails?.year || '',
      color: data.vehicleDetails?.color || '',
      plateNumber: data.vehicleDetails?.plateNumber || '',
      type: data.vehicleDetails?.type || 'sedan' // sedan, suv, bike, wheelchair_accessible
    };
    this.documents = {
      license: data.documents?.license || '',
      insurance: data.documents?.insurance || '',
      registration: data.documents?.registration || '',
      backgroundCheck: data.documents?.backgroundCheck || ''
    };
    this.membershipPlan = data.membershipPlan || 'basic'; // basic, premium, pro
    this.isVerified = data.isVerified || false;
    this.isOnline = data.isOnline || false;
    this.currentLocation = data.currentLocation || null;
    this.rating = data.rating || 0;
    this.totalRides = data.totalRides || 0;
    this.earnings = {
      total: 0,
      weekly: 0,
      monthly: 0,
      today: 0
    };
    this.availability = {
      monday: { start: '06:00', end: '22:00', available: true },
      tuesday: { start: '06:00', end: '22:00', available: true },
      wednesday: { start: '06:00', end: '22:00', available: true },
      thursday: { start: '06:00', end: '22:00', available: true },
      friday: { start: '06:00', end: '22:00', available: true },
      saturday: { start: '06:00', end: '22:00', available: true },
      sunday: { start: '06:00', end: '22:00', available: true }
    };
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return this;
  }
}

module.exports = Driver;
