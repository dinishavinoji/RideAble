import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { CreditCard, Wallet, Smartphone, Plus, History } from 'lucide-react';

// 🔹 Define a type for a Transaction
type Transaction = {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  timestamp: string;
  status: string;
};

const PaymentOptions: React.FC = () => {
  const { user, addToWallet } = useAuth();
  const { settings, triggerHaptic, speak } = useAccessibility();

  const [walletAmount, setWalletAmount] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]); // ✅ Fixed typing
  const [loading, setLoading] = useState(false);

  // Mock transaction data
  useEffect(() => {
    const mockTransactions: Transaction[] = [
      {
        id: '1',
        type: 'debit',
        amount: -450,
        description: 'Ride payment - MG Road to Airport',
        timestamp: '2024-01-15T10:30:00Z',
        status: 'completed'
      },
      {
        id: '2',
        type: 'credit',
        amount: 1000,
        description: 'Wallet top-up',
        timestamp: '2024-01-14T15:20:00Z',
        status: 'completed'
      },
      {
        id: '3',
        type: 'debit',
        amount: -280,
        description: 'Ride payment - Koramangala to Whitefield',
        timestamp: '2024-01-12T18:45:00Z',
        status: 'completed'
      }
    ];
    setTransactions(mockTransactions);
  }, []);

  const paymentMethods = [
    {
      id: 'wallet',
      name: 'Rideable Wallet',
      icon: Wallet,
      balance: user?.wallet.balance || 0,
      description: 'Your digital wallet balance',
      color: 'var(--primary-color)'
    },
    {
      id: 'upi',
      name: 'UPI Payment',
      icon: Smartphone,
      description: 'Pay using UPI apps like PhonePe, Google Pay',
      color: 'var(--success-color)'
    },
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: CreditCard,
      description: 'Pay using your bank card',
      color: 'var(--warning-color)'
    }
  ];

  const handleAddToWallet = async () => {
    if (!walletAmount || parseFloat(walletAmount) <= 0) {
      triggerHaptic('heavy');
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);
    triggerHaptic('medium');

    try {
      await addToWallet(parseFloat(walletAmount));
      setWalletAmount('');
      if (settings.voiceCommands) {
        speak(`Added ₹${walletAmount} to your wallet successfully`);
      }
    } catch (error) {
      console.error('Failed to add money to wallet:', error);
      alert('Failed to add money to wallet');
    } finally {
      setLoading(false);
    }
  };

  const formatTransactionDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="payment-options">
      <div className="payment-header" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CreditCard size={24} />
          Payment Options
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>
          Manage your payment methods and wallet
        </p>
      </div>

      {/* Payment Methods */}
      <div className="payment-methods grid grid-3" style={{ marginBottom: '2rem' }}>
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          return (
            <div
              key={method.id}
              className="payment-method-card card"
              style={{
                textAlign: 'center',
                border: '2px solid var(--border-color)',
                transition: 'var(--transition)',
                cursor: 'pointer'
              }}
              onClick={() => triggerHaptic('light')}
              onMouseEnter={() => triggerHaptic('light')}
            >
              <div
                style={{
                  background: method.color,
                  color: 'white',
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem',
                  fontSize: '1.5rem'
                }}
              >
                <Icon size={24} />
              </div>

              <h3 style={{ margin: '0 0 0.5rem 0' }}>{method.name}</h3>
              <p
                style={{
                  margin: '0 0 1rem 0',
                  color: 'var(--text-secondary)',
                  fontSize: '0.9rem'
                }}
              >
                {method.description}
              </p>

              {method.id === 'wallet' && (
                <div
                  style={{
                    background: 'var(--bg-secondary)',
                    padding: '0.5rem',
                    borderRadius: 'var(--border-radius)',
                    marginBottom: '1rem'
                  }}
                >
                  <div
                    style={{
                      fontSize: '1.2rem',
                      fontWeight: '600',
                      color: 'var(--success-color)'
                    }}
                  >
                    ₹{(method.balance ?? 0).toFixed(2)}
                  </div>
                  <div
                    style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}
                  >
                    Available Balance
                  </div>
                </div>
              )}

              <button className="btn btn-secondary" style={{ width: '100%' }}>
                {method.id === 'wallet' ? 'Manage Wallet' : 'Setup Payment'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Money to Wallet */}
      <div className="wallet-topup card" style={{ marginBottom: '2rem' }}>
        <h3
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}
        >
          <Plus size={20} />
          Add Money to Wallet
        </h3>

        <div
          className="topup-form"
          style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}
        >
          <div className="form-group" style={{ flex: 1 }}>
            <label className="input-label">Amount (₹)</label>
            <input
              type="number"
              className="input"
              placeholder="Enter amount"
              value={walletAmount}
              onChange={(e) => setWalletAmount(e.target.value)}
              min="1"
              style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
            />
          </div>
          <button
            className="btn"
            onClick={handleAddToWallet}
            disabled={loading || !walletAmount}
            style={{
              padding: '12px 24px',
              fontSize: settings.largeText ? '1.1em' : '1em'
            }}
          >
            {loading ? <div className="loading"></div> : 'Add Money'}
          </button>
        </div>

        {/* Quick Amount Buttons */}
        <div className="quick-amounts" style={{ marginTop: '1rem' }}>
          <p
            style={{
              margin: '0 0 0.5rem 0',
              fontSize: '0.9rem',
              color: 'var(--text-secondary)'
            }}
          >
            Quick amounts:
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[100, 500, 1000, 2000].map((amount) => (
              <button
                key={amount}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                onClick={() => {
                  setWalletAmount(amount.toString());
                  triggerHaptic('light');
                }}
              >
                ₹{amount}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="transaction-history card">
        <h3
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}
        >
          <History size={20} />
          Recent Transactions
        </h3>

        {transactions.length === 0 ? (
          <div
            className="text-center"
            style={{ padding: '2rem', color: 'var(--text-secondary)' }}
          >
            <History
              size={48}
              style={{ margin: '0 auto 1rem', opacity: 0.5 }}
            />
            <p>No transactions yet</p>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="transaction-item"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  marginBottom: '0.5rem',
                  background: 'var(--bg-secondary)'
                }}
              >
                <div className="transaction-info">
                  <div
                    style={{ fontWeight: '600', marginBottom: '0.25rem' }}
                  >
                    {transaction.description}
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)'
                    }}
                  >
                    {formatTransactionDate(transaction.timestamp)}
                  </div>
                </div>
                <div
                  className="transaction-amount"
                  style={{
                    textAlign: 'right',
                    fontWeight: '600',
                    color:
                      transaction.type === 'credit'
                        ? 'var(--success-color)'
                        : 'var(--error-color)'
                  }}
                >
                  {transaction.type === 'credit' ? '+' : ''}₹
                  {Math.abs(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentOptions;
