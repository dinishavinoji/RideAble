import React, { useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Car, MapPin, Clock, DollarSign, TrendingUp, Users } from 'lucide-react';

const DriverDashboard: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [isOnline, setIsOnline] = useState(false);

  const handleToggleOnline = () => {
    setIsOnline(!isOnline);
    triggerHaptic('medium');
    if (settings.voiceCommands) {
      speak(`Driver status changed to ${!isOnline ? 'online' : 'offline'}`);
    }
  };

  const stats = {
    todayEarnings: 1250,
    todayRides: 8,
    rating: 4.8,
    totalRides: 1250,
    onlineTime: '6h 30m',
    weeklyEarnings: 8750
  };

  const recentRides = [
    {
      id: '1',
      passenger: 'Rajesh Kumar',
      pickup: 'MG Road',
      dropoff: 'Airport',
      fare: 450,
      rating: 5,
      time: '2:30 PM'
    },
    {
      id: '2',
      passenger: 'Priya Sharma',
      pickup: 'Koramangala',
      dropoff: 'Whitefield',
      fare: 280,
      rating: 4,
      time: '1:45 PM'
    }
  ];

  return (
    <div className="driver-dashboard">
      <div className="dashboard-header mb-4">
        <h2>Driver Dashboard</h2>
        <p>Monitor your rides and earnings</p>
      </div>

      {/* Online Status Toggle */}
      <div className="status-toggle card mb-4">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem'
        }}>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>Driver Status</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {isOnline ? 'You are online and receiving ride requests' : 'You are offline'}
            </p>
          </div>
          <button
            className={`btn ${isOnline ? 'btn-success' : 'btn-secondary'}`}
            onClick={handleToggleOnline}
            style={{
              padding: '1rem 2rem',
              fontSize: '1.1rem',
              fontWeight: '600'
            }}
          >
            {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid grid grid-4 mb-4">
        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <DollarSign size={32} style={{ color: 'var(--success-color)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>₹{stats.todayEarnings}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Today's Earnings</p>
        </div>

        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <Car size={32} style={{ color: 'var(--primary-color)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>{stats.todayRides}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Today's Rides</p>
        </div>

        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <TrendingUp size={32} style={{ color: 'var(--warning-color)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>{stats.rating}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Rating</p>
        </div>

        <div className="stat-card card" style={{ textAlign: 'center' }}>
          <Clock size={32} style={{ color: 'var(--text-secondary)', margin: '0 auto 0.5rem' }} />
          <h3 style={{ margin: '0 0 0.25rem 0' }}>{stats.onlineTime}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Online Time</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions grid grid-2 mb-4">
        <div className="action-card card" style={{ textAlign: 'center', cursor: 'pointer' }}>
          <MapPin size={48} style={{ color: 'var(--primary-color)', margin: '0 auto 1rem' }} />
          <h3 style={{ margin: '0 0 0.5rem 0' }}>Update Location</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Update your current location for better ride matching
          </p>
        </div>

        <div className="action-card card" style={{ textAlign: 'center', cursor: 'pointer' }}>
          <Users size={48} style={{ color: 'var(--success-color)', margin: '0 auto 1rem' }} />
          <h3 style={{ margin: '0 0 0.5rem 0' }}>View Requests</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            View and accept incoming ride requests
          </p>
        </div>
      </div>

      {/* Recent Rides */}
      <div className="recent-rides card">
        <h3 style={{ marginBottom: '1rem' }}>Recent Rides</h3>
        {recentRides.length === 0 ? (
          <div className="text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>
            <Car size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>No recent rides</p>
          </div>
        ) : (
          <div className="rides-list">
            {recentRides.map((ride) => (
              <div key={ride.id} className="ride-item" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '0.5rem',
                background: 'var(--bg-secondary)'
              }}>
                <div className="ride-info">
                  <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                    {ride.passenger}
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {ride.pickup} → {ride.dropoff}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {ride.time}
                  </div>
                </div>
                <div className="ride-details" style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '600', color: 'var(--success-color)', marginBottom: '0.25rem' }}>
                    ₹{ride.fare}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: '0.8rem' }}>⭐</span>
                    <span style={{ fontSize: '0.9rem' }}>{ride.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboard;
