const express = require('express');
const { body, validationResult } = require('express-validator');
const Payment = require('../models/Payment');
const dataStorage = require('../utils/dataStorage');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Process payment
router.post('/process', authenticateToken, [
  body('rideId').notEmpty().withMessage('Ride ID is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('method').isIn(['wallet', 'upi', 'card']).withMessage('Invalid payment method')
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

    const { rideId, amount, method } = req.body;

    // Check if ride exists and belongs to user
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
        message: 'Unauthorized to pay for this ride'
      });
    }

    if (ride.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Ride has already been paid'
      });
    }

    // Check wallet balance if paying with wallet
    if (method === 'wallet') {
      const user = dataStorage.findById('users.json', req.user.id);
      if (user.wallet.balance < amount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient wallet balance'
        });
      }
    }

    // Create payment record
    const paymentData = {
      userId: req.user.id,
      rideId,
      amount,
      method,
      status: 'pending',
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    const payment = new Payment(paymentData);
    const savedPayment = dataStorage.create('payments.json', payment);

    // Mock payment processing
    setTimeout(() => {
      // Simulate payment success
      const updatedPayment = dataStorage.update('payments.json', savedPayment.id, {
        status: 'completed',
        gatewayResponse: {
          transactionId: savedPayment.transactionId,
          status: 'success',
          timestamp: new Date().toISOString()
        }
      });

      // Update ride payment status
      dataStorage.update('rides.json', rideId, {
        paymentStatus: 'paid'
      });

      // Deduct from wallet if applicable
      if (method === 'wallet') {
        const user = dataStorage.findById('users.json', req.user.id);
        const newBalance = user.wallet.balance - amount;
        const transaction = {
          id: require('uuid').v4(),
          type: 'debit',
          amount: -amount,
          description: `Payment for ride ${rideId}`,
          timestamp: new Date().toISOString()
        };

        dataStorage.update('users.json', req.user.id, {
          'wallet.balance': newBalance,
          'wallet.transactions': [...user.wallet.transactions, transaction]
        });
      }
    }, 2000);

    res.json({
      success: true,
      message: 'Payment processing initiated',
      data: {
        paymentId: savedPayment.id,
        transactionId: savedPayment.transactionId,
        status: 'processing'
      }
    });
  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment processing failed'
    });
  }
});

// Get payment status
router.get('/status/:paymentId', authenticateToken, (req, res) => {
  try {
    const { paymentId } = req.params;
    const payment = dataStorage.findById('payments.json', paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this payment'
      });
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment status'
    });
  }
});

// Get payment history
router.get('/history', authenticateToken, (req, res) => {
  try {
    const payments = dataStorage.getAll('payments.json');
    const userPayments = payments.filter(payment => payment.userId === req.user.id);
    
    // Sort by creation date (newest first)
    userPayments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      data: userPayments
    });
  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment history'
    });
  }
});

// Request refund
router.post('/refund', authenticateToken, [
  body('paymentId').notEmpty().withMessage('Payment ID is required'),
  body('reason').notEmpty().withMessage('Refund reason is required')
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

    const { paymentId, reason } = req.body;
    const payment = dataStorage.findById('payments.json', paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to request refund for this payment'
      });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only request refund for completed payments'
      });
    }

    // Update payment with refund request
    const updatedPayment = dataStorage.update('payments.json', paymentId, {
      status: 'refund_requested',
      refundReason: reason,
      refundAmount: payment.amount
    });

    res.json({
      success: true,
      message: 'Refund request submitted successfully',
      data: updatedPayment
    });
  } catch (error) {
    console.error('Refund request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to request refund'
    });
  }
});

// Get wallet balance
router.get('/wallet', authenticateToken, (req, res) => {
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
      data: {
        balance: user.wallet.balance,
        transactions: user.wallet.transactions.slice(-10) // Last 10 transactions
      }
    });
  } catch (error) {
    console.error('Wallet balance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wallet balance'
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

    const updatedUser = dataStorage.update('users.json', req.user.id, {
      'wallet.balance': newBalance,
      'wallet.transactions': [...user.wallet.transactions, transaction]
    });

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
