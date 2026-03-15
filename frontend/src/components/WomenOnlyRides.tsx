import React, { useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Users, Shield, Star, MapPin, Clock } from 'lucide-react';

const WomenOnlyRides: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [isEnabled, setIsEnabled] = useState(settings.womenOnlyRides);

  const handleToggle = () => {
    setIsEnabled(!isEnabled);
    triggerHaptic('medium');
    if (settings.voiceCommands) {
      speak(`Women only rides ${!isEnabled ? 'enabled' : 'disabled'}`);
    }
  };

  const womenDrivers = [
    {
      id: '1',
      name: 'Priya Sharma',
      rating: 4.9,
      totalRides: 1250,
      vehicle: 'Maruti Swift',
      plateNumber: 'KA-01-AB-1234',
      distance: '2.5 km',
      eta: '5 min',
      isOnline: true
    },
    {
      id: '2',
      name: 'Anita Singh',
      rating: 4.8,
      totalRides: 980,
      vehicle: 'Honda City',
      plateNumber: 'KA-02-CD-5678',
      distance: '3.2 km',
      eta: '7 min',
      isOnline: true
    },
    {
      id: '3',
      name: 'Sunita Patel',
      rating: 4.9,
      totalRides: 1100,
      vehicle: 'Toyota Innova',
      plateNumber: 'KA-03-EF-9012',
      distance: '4.1 km',
      eta: '9 min',
      isOnline: false
    }
  ];

  const handleRequestRide = (driver: any) => {
    triggerHaptic('heavy');
    if (settings.voiceCommands) {
      speak(`Requesting women only ride with ${driver.name}`);
    }
    // Handle ride request logic
    console.log('Requesting women only ride with:', driver);
  };

  return (
    <div className="women-only-rides">
      <div className="women-rides-header mb-4">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users size={24} />
          Women Only Rides
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Request rides with verified female drivers for added safety and comfort
        </p>
      </div>

      {/* Toggle Switch */}
      <div className="toggle-section card mb-4">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem'
        }}>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>Enable Women Only Rides</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              When enabled, you'll only be matched with female drivers
            </p>
          </div>
          <div style={{
            width: '60px',
            height: '30px',
            background: isEnabled ? 'var(--primary-color)' : 'var(--border-color)',
            borderRadius: '30px',
            position: 'relative',
            cursor: 'pointer',
            transition: 'var(--transition)'
          }} onClick={handleToggle}>
            <div style={{
              width: '26px',
              height: '26px',
              background: 'white',
              borderRadius: '50%',
              position: 'absolute',
              top: '2px',
              left: isEnabled ? '32px' : '2px',
              transition: 'var(--transition)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }}></div>
          </div>
        </div>
      </div>

      {/* Safety Features */}
      <div className="safety-features card mb-4">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Shield size={20} />
          Safety Features
        </h3>
        <div className="features-grid grid grid-2">
          <div className="feature-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)'
          }}>
            <Shield size={16} style={{ color: 'var(--success-color)' }} />
            <span style={{ fontSize: '0.9rem' }}>Verified Female Drivers</span>
          </div>
          <div className="feature-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)'
          }}>
            <Users size={16} style={{ color: 'var(--primary-color)' }} />
            <span style={{ fontSize: '0.9rem' }}>Women-Only Matching</span>
          </div>
          <div className="feature-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)'
          }}>
            <Star size={16} style={{ color: 'var(--warning-color)' }} />
            <span style={{ fontSize: '0.9rem' }}>High-Rated Drivers</span>
          </div>
          <div className="feature-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)'
          }}>
            <Shield size={16} style={{ color: 'var(--error-color)' }} />
            <span style={{ fontSize: '0.9rem' }}>Emergency SOS</span>
          </div>
        </div>
      </div>

      {/* Available Women Drivers */}
      <div className="available-drivers card">
        <h3 style={{ marginBottom: '1rem' }}>Available Women Drivers</h3>
        {womenDrivers.length === 0 ? (
          <div className="text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>
            <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>No women drivers available at the moment</p>
          </div>
        ) : (
          <div className="drivers-list">
            {womenDrivers.map((driver) => (
              <div key={driver.id} className="driver-card" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '1rem',
                background: driver.isOnline ? 'var(--bg-color)' : 'var(--bg-secondary)',
                opacity: driver.isOnline ? 1 : 0.7
              }}>
                <div className="driver-avatar" style={{
                  width: '50px',
                  height: '50px',
                  background: 'var(--primary-color)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.2rem'
                }}>
                  👩
                </div>
                
                <div className="driver-info" style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <h4 style={{ margin: 0 }}>{driver.name}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Star size={14} style={{ color: 'var(--warning-color)' }} />
                      <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{driver.rating}</span>
                    </div>
                  </div>
                  <p style={{ margin: '0 0 0.25rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {driver.vehicle} • {driver.plateNumber}
                  </p>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    {driver.totalRides} rides completed
                  </p>
                </div>
                
                <div className="driver-distance" style={{ textAlign: 'right', marginRight: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem' }}>
                    <MapPin size={14} style={{ color: 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '0.9rem' }}>{driver.distance}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={14} style={{ color: 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '0.9rem' }}>{driver.eta}</span>
                  </div>
                </div>
                
                <button
                  className="btn"
                  onClick={() => handleRequestRide(driver)}
                  disabled={!driver.isOnline}
                  style={{
                    padding: '0.75rem 1.5rem',
                    fontSize: '0.9rem'
                  }}
                >
                  {driver.isOnline ? 'Request Ride' : 'Offline'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Safety Tips */}
      <div className="safety-tips card mt-4">
        <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>
          Safety Tips for Women
        </h3>
        <div className="tips-list" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
            <li>Always verify the driver's details before getting in the vehicle</li>
            <li>Share your ride details with a trusted contact</li>
            <li>Use the in-app emergency button if you feel unsafe</li>
            <li>Trust your instincts - if something feels wrong, cancel the ride</li>
            <li>Keep your phone charged and accessible during the ride</li>
            <li>Report any inappropriate behavior immediately</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default WomenOnlyRides;
