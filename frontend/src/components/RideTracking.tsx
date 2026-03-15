import React, { useState, useEffect } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Navigation, Clock, MapPin, Phone, Star } from 'lucide-react';
import GoogleMap from './GoogleMap';

interface Ride {
  id: string;
  status: string;
  driverId: string;
  pickupLocation: any;
  dropoffLocation: any;
  estimatedDuration: number;
  fare: any;
}

interface RideTrackingProps {
  ride: Ride;
  apiKey: string;
}

const RideTracking: React.FC<RideTrackingProps> = ({ ride, apiKey }) => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [driverLocation, setDriverLocation] = useState(null);
  const [estimatedArrival, setEstimatedArrival] = useState(5);

  useEffect(() => {
    // Simulate real-time location updates
    const interval = setInterval(() => {
      setEstimatedArrival(prev => Math.max(0, prev - 1));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const statusMessages = {
    requested: 'Looking for a driver...',
    accepted: 'Driver found! They are on their way.',
    arrived: 'Your driver has arrived!',
    started: 'Ride in progress',
    completed: 'Ride completed'
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'requested': return 'var(--warning-color)';
      case 'accepted': return 'var(--primary-color)';
      case 'arrived': return 'var(--success-color)';
      case 'started': return 'var(--primary-color)';
      case 'completed': return 'var(--success-color)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="ride-tracking card">
      <div className="tracking-header" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Navigation size={24} />
          Track Your Ride
        </h2>
        <div 
          className="ride-status"
          style={{
            padding: '0.5rem 1rem',
            background: getStatusColor(ride.status),
            color: 'white',
            borderRadius: 'var(--border-radius)',
            display: 'inline-block',
            fontWeight: '600'
          }}
        >
          {statusMessages[ride.status as keyof typeof statusMessages] || ride.status}
        </div>
      </div>

      {/* Live Map */}
      <div className="map-container" style={{
        borderRadius: 'var(--border-radius)',
        marginBottom: '1.5rem',
        overflow: 'hidden'
      }}>
        <GoogleMap
          apiKey={apiKey}
          center={ride.pickupLocation?.coordinates || { lat: 28.6139, lng: 77.2090 }}
          zoom={14}
          markers={[
            ...(ride.pickupLocation ? [{
              position: ride.pickupLocation.coordinates,
              title: 'Pickup Location',
              icon: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png'
            }] : []),
            ...(ride.dropoffLocation ? [{
              position: ride.dropoffLocation.coordinates,
              title: 'Destination',
              icon: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
            }] : []),
            ...(driverLocation ? [{
              position: driverLocation,
              title: 'Driver Location',
              icon: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
            }] : [])
          ]}
          directions={ride.pickupLocation && ride.dropoffLocation ? {
            origin: ride.pickupLocation.coordinates,
            destination: ride.dropoffLocation.coordinates
          } : undefined}
          style={{ height: '300px', width: '100%' }}
        />
      </div>

      {/* Ride Details */}
      <div className="ride-details grid grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="detail-card" style={{
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          border: '1px solid var(--border-color)'
        }}>
          <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={16} />
            Pickup
          </h4>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            {ride.pickupLocation?.address || 'Current Location'}
          </p>
        </div>

        <div className="detail-card" style={{
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          border: '1px solid var(--border-color)'
        }}>
          <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={16} />
            Drop-off
          </h4>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            {ride.dropoffLocation?.address || 'Destination'}
          </p>
        </div>
      </div>

      {/* Driver Info */}
      <div className="driver-info card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Your Driver</h3>
        <div className="driver-details" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="driver-avatar" style={{
            width: '60px',
            height: '60px',
            background: 'var(--primary-color)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.5rem'
          }}>
            👨‍💼
          </div>
          <div className="driver-info-text" style={{ flex: 1 }}>
            <h4 style={{ margin: '0 0 0.25rem 0' }}>Rajesh Kumar</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Star size={16} style={{ color: 'var(--warning-color)' }} />
              <span>4.8 (127 rides)</span>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Toyota Innova • KA-01-AB-1234
            </p>
          </div>
          <button 
            className="btn btn-secondary"
            style={{ padding: '0.5rem' }}
            onClick={() => triggerHaptic('light')}
          >
            <Phone size={16} />
          </button>
        </div>
      </div>

      {/* Ride Stats */}
      <div className="ride-stats grid grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card" style={{
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          textAlign: 'center',
          border: '1px solid var(--border-color)'
        }}>
          <Clock size={24} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
          <div style={{ fontSize: '1.2rem', fontWeight: '600' }}>{estimatedArrival} min</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ETA</div>
        </div>

        <div className="stat-card" style={{
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          textAlign: 'center',
          border: '1px solid var(--border-color)'
        }}>
          <Navigation size={24} style={{ color: 'var(--success-color)', marginBottom: '0.5rem' }} />
          <div style={{ fontSize: '1.2rem', fontWeight: '600' }}>2.5 km</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Distance</div>
        </div>

        <div className="stat-card" style={{
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          textAlign: 'center',
          border: '1px solid var(--border-color)'
        }}>
          <span style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>₹</span>
          <div style={{ fontSize: '1.2rem', fontWeight: '600' }}>{ride.fare?.total || 0}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Fare</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="tracking-actions" style={{ display: 'flex', gap: '1rem' }}>
        <button 
          className="btn btn-secondary"
          style={{ flex: 1 }}
          onClick={() => triggerHaptic('medium')}
        >
          Cancel Ride
        </button>
        <button 
          className="btn btn-warning"
          style={{ flex: 1 }}
          onClick={() => {
            triggerHaptic('heavy');
            if (settings.voiceCommands) {
              speak('Emergency SOS triggered. Emergency services have been notified.');
            }
          }}
        >
          🆘 Emergency
        </button>
      </div>
    </div>
  );
};

export default RideTracking;
