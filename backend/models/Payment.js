const { v4: uuidv4 } = require('uuid');

class Payment {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.userId = data.userId;
    this.rideId = data.rideId;
    this.amount = data.amount;
    this.currency = data.currency || 'INR';
    this.method = data.method; // wallet, upi, card
    this.status = data.status || 'pending'; // pending, completed, failed, refunded
    this.transactionId = data.transactionId || null;
    this.gatewayResponse = data.gatewayResponse || null;
    this.refundAmount = data.refundAmount || 0;
    this.refundReason = data.refundReason || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return this;
  }
}

module.exports = Payment;
