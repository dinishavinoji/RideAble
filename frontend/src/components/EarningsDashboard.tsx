import React, { useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { DollarSign, TrendingUp, Calendar, BarChart3, Download } from 'lucide-react';

const EarningsDashboard: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [selectedPeriod, setSelectedPeriod] = useState('today');

  const earningsData = {
    today: {
      earnings: 1250,
      rides: 8,
      hours: 6.5,
      averagePerRide: 156.25
    },
    weekly: {
      earnings: 8750,
      rides: 56,
      hours: 42,
      averagePerRide: 156.25
    },
    monthly: {
      earnings: 35000,
      rides: 224,
      hours: 168,
      averagePerRide: 156.25
    }
  };

  const periods = [
    { id: 'today', label: 'Today', icon: Calendar },
    { id: 'weekly', label: 'This Week', icon: Calendar },
    { id: 'monthly', label: 'This Month', icon: Calendar }
  ];

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
    triggerHaptic('light');
    if (settings.voiceCommands) {
      speak(`Viewing ${period} earnings`);
    }
  };

  const currentData = earningsData[selectedPeriod as keyof typeof earningsData];

  const recentTransactions = [
    {
      id: '1',
      type: 'ride',
      amount: 450,
      description: 'MG Road to Airport',
      time: '2:30 PM',
      status: 'completed'
    },
    {
      id: '2',
      type: 'ride',
      amount: 280,
      description: 'Koramangala to Whitefield',
      time: '1:45 PM',
      status: 'completed'
    },
    {
      id: '3',
      type: 'bonus',
      amount: 100,
      description: 'Peak hour bonus',
      time: '12:00 PM',
      status: 'completed'
    },
    {
      id: '4',
      type: 'ride',
      amount: 320,
      description: 'Indiranagar to Electronic City',
      time: '11:15 AM',
      status: 'completed'
    }
  ];

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'ride': return '🚗';
      case 'bonus': return '🎁';
      case 'incentive': return '⭐';
      default: return '💰';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'ride': return 'var(--primary-color)';
      case 'bonus': return 'var(--success-color)';
      case 'incentive': return 'var(--warning-color)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="earnings-dashboard">
      <div className="dashboard-header mb-4">
        <h2>Earnings Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Track your earnings and performance metrics
        </p>
      </div>

      {/* Period Selector */}
      <div className="period-selector mb-4">
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          {periods.map((period) => {
            const Icon = period.icon;
            return (
              <button
                key={period.id}
                onClick={() => handlePeriodChange(period.id)}
                className={`period-button ${selectedPeriod === period.id ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  border: selectedPeriod === period.id ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  background: selectedPeriod === period.id ? 'var(--primary-color)' : 'var(--bg-color)',
                  color: selectedPeriod === period.id ? 'white' : 'var(--text-color)',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                <Icon size={16} />
                <span>{period.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Earnings Overview */}
      <div className="earnings-overview grid grid-4 mb-4">
        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <DollarSign size={32} style={{ color: 'var(--success-color)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>₹{currentData.earnings}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Total Earnings</p>
        </div>

        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <BarChart3 size={32} style={{ color: 'var(--primary-color)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>{currentData.rides}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Total Rides</p>
        </div>

        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <Calendar size={32} style={{ color: 'var(--warning-color)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>{currentData.hours}h</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Online Hours</p>
        </div>

        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <TrendingUp size={32} style={{ color: 'var(--success-color)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>₹{currentData.averagePerRide}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Avg per Ride</p>
        </div>
      </div>

      {/* Earnings Chart Placeholder */}
      <div className="earnings-chart card mb-4">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem'
        }}>
          <h3>Earnings Trend</h3>
          <button className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={16} />
            Export
          </button>
        </div>
        <div style={{
          height: '200px',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <BarChart3 size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>Earnings chart would be displayed here</p>
            <p style={{ fontSize: '0.8rem' }}>Integration with charting library needed</p>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="recent-transactions card">
        <h3 style={{ marginBottom: '1rem' }}>Recent Transactions</h3>
        {recentTransactions.length === 0 ? (
          <div className="text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>
            <DollarSign size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>No transactions yet</p>
          </div>
        ) : (
          <div className="transactions-list">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="transaction-item" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '0.5rem',
                background: 'var(--bg-secondary)'
              }}>
                <div style={{
                  fontSize: '1.5rem',
                  width: '40px',
                  textAlign: 'center'
                }}>
                  {getTransactionIcon(transaction.type)}
                </div>
                
                <div className="transaction-info" style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                    {transaction.description}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {transaction.time} • {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                  </div>
                </div>
                
                <div className="transaction-amount" style={{
                  textAlign: 'right',
                  fontWeight: '600',
                  color: getTransactionColor(transaction.type)
                }}>
                  +₹{transaction.amount}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Earnings Tips */}
      <div className="earnings-tips card mt-4">
        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>
          Tips to Increase Earnings
        </h3>
        <div className="tips-list" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
            <li>Drive during peak hours (7-9 AM, 5-7 PM) for higher demand</li>
            <li>Stay online during weekends and holidays for bonus opportunities</li>
            <li>Maintain a high rating to get priority ride requests</li>
            <li>Consider upgrading to Premium or Pro membership for lower commission</li>
            <li>Drive in high-demand areas like airports, malls, and business districts</li>
            <li>Keep your vehicle clean and provide excellent customer service</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EarningsDashboard;
