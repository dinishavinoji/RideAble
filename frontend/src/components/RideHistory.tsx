import React, { useState, useEffect } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { History, MapPin, Star, Repeat } from 'lucide-react';

// ✅ Define the Ride type
type Ride = {
  id: string;
  date: string;
  pickup: string;
  dropoff: string;
  driver: string;
  vehicle: string;
  fare: number;
  rating: number;
  status: 'completed' | 'cancelled' | 'in_progress';
  type: 'normal' | 'carpool' | 'ride_sharing';
};

const RideHistory: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();

  // ✅ Use Ride[] instead of never[]
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock ride history data
  useEffect(() => {
    const mockRides: Ride[] = [
      {
        id: '1',
        date: '2024-01-15',
        pickup: 'MG Road, Bangalore',
        dropoff: 'Kempegowda International Airport',
        driver: 'Rajesh Kumar',
        vehicle: 'Toyota Innova',
        fare: 450,
        rating: 5,
        status: 'completed',
        type: 'normal'
      },
      {
        id: '2',
        date: '2024-01-12',
        pickup: 'Koramangala',
        dropoff: 'Whitefield',
        driver: 'Priya Sharma',
        vehicle: 'Maruti Swift',
        fare: 280,
        rating: 4,
        status: 'completed',
        type: 'carpool'
      },
      {
        id: '3',
        date: '2024-01-10',
        pickup: 'Indiranagar',
        dropoff: 'Electronic City',
        driver: 'Amit Singh',
        vehicle: 'Honda City',
        fare: 320,
        rating: 5,
        status: 'completed',
        type: 'ride_sharing'
      }
    ];
    
    setTimeout(() => {
      setRides(mockRides); // ✅ no TS error now
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'var(--success-color)';
      case 'cancelled': return 'var(--error-color)';
      case 'in_progress': return 'var(--primary-color)';
      default: return 'var(--text-secondary)';
    }
  };

  const getRideTypeIcon = (type: string) => {
    switch (type) {
      case 'normal': return '🚗';
      case 'carpool': return '👥';
      case 'ride_sharing': return '🤝';
      default: return '🚗';
    }
  };

  const handleRepeatRide = (ride: Ride) => {
    triggerHaptic('medium');
    if (settings.voiceCommands) {
      speak(`Repeating ride from ${ride.pickup} to ${ride.dropoff}`);
    }
    console.log('Repeating ride:', ride);
  };

  if (loading) {
    return (
      <div className="card text-center">
        <div className="loading" style={{ margin: '2rem auto' }}></div>
        <p>Loading ride history...</p>
      </div>
    );
  }

  return (
    <div className="ride-history">
      <div className="history-header" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={24} />
          Ride History
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>
          Your past rides and bookings
        </p>
      </div>

      {rides.length === 0 ? (
        <div className="card text-center">
          <History size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem' }} />
          <h3>No ride history</h3>
          <p>You haven't taken any rides yet. Book your first ride to get started!</p>
        </div>
      ) : (
        <div className="rides-list">
          {rides.map((ride) => (
            <div key={ride.id} className="ride-item card" style={{
              marginBottom: '1rem',
              padding: '1.5rem',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--border-radius)',
              transition: 'var(--transition)'
            }}>
              <div className="ride-header" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1rem'
              }}>
                <div className="ride-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1.2rem' }}>{getRideTypeIcon(ride.type)}</span>
                    <h3 style={{ margin: 0, textTransform: 'capitalize' }}>{ride.type.replace('_', ' ')}</h3>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      background: getStatusColor(ride.status),
                      color: 'white',
                      borderRadius: 'var(--border-radius)',
                      fontSize: '0.8rem',
                      textTransform: 'capitalize'
                    }}>
                      {ride.status}
                    </span>
                  </div>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {new Date(ride.date).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="ride-fare" style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--success-color)' }}>
                    ₹{ride.fare}
                  </div>
                </div>
              </div>

              <div className="ride-route" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <MapPin size={16} style={{ color: 'var(--success-color)' }} />
                  <span style={{ fontWeight: '600' }}>From:</span>
                  <span>{ride.pickup}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={16} style={{ color: 'var(--error-color)' }} />
                  <span style={{ fontWeight: '600' }}>To:</span>
                  <span>{ride.dropoff}</span>
                </div>
              </div>

              <div className="ride-details" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '1rem'
              }}>
                <div className="driver-info">
                  <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{ride.driver}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{ride.vehicle}</div>
                </div>
                <div className="rating" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Star size={16} style={{ color: 'var(--warning-color)' }} />
                  <span style={{ fontWeight: '600' }}>{ride.rating}</span>
                </div>
              </div>

              <div className="ride-actions" style={{ display: 'flex', gap: '1rem' }}>
                <button
                  className="btn btn-secondary"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                  onClick={() => handleRepeatRide(ride)}
                >
                  <Repeat size={16} />
                  Repeat Ride
                </button>
                <button
                  className="btn"
                  style={{ flex: 1 }}
                  onClick={() => triggerHaptic('light')}
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RideHistory;
