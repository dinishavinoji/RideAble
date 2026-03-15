import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useVoice } from '../contexts/VoiceContext';
import GoogleMap from '../components/GoogleMap';
import VoiceControl from '../components/VoiceControl';
import { 
  Navigation, 
  MapPin, 
  Clock, 
  Phone, 
  Star, 
  DollarSign,
  ArrowLeft,
  MessageCircle,
  Share2
} from 'lucide-react';

interface Location {
  address: string;
  coordinates: google.maps.LatLngLiteral;
  placeId?: string;
}

interface RideData {
  pickup: Location;
  destination: Location;
  estimatedDistance: number;
  estimatedDuration: number;
  estimatedFare: number;
  rideType: string;
  status?: string;
  driverId?: string;
  bookingTime?: Date;
}

interface TrackLocationPageProps {
  rideData: RideData;
  onBack: () => void;
}

const TrackLocationPage: React.FC<TrackLocationPageProps> = ({ rideData, onBack }) => {
  const { user } = useAuth();
  const { settings, triggerHaptic } = useAccessibility();
  const { speak, translate, currentLanguage } = useVoice();
  
  const [rideStatus, setRideStatus] = useState('searching');
  const [driverLocation, setDriverLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [estimatedArrival, setEstimatedArrival] = useState(8);
  const [translatedTexts, setTranslatedTexts] = useState<{[key: string]: string}>({});

  // Simulate ride progression
  useEffect(() => {
    const statusProgression = ['searching', 'driver_found', 'driver_arriving', 'driver_arrived', 'in_progress'];
    let currentIndex = 0;

    const interval = setInterval(() => {
      if (currentIndex < statusProgression.length - 1) {
        currentIndex++;
        setRideStatus(statusProgression[currentIndex]);
        
        // Update ETA
        if (statusProgression[currentIndex] === 'driver_found') {
          setEstimatedArrival(5);
          // Simulate driver location
          setDriverLocation({
            lat: rideData.pickup.coordinates.lat + 0.005,
            lng: rideData.pickup.coordinates.lng + 0.005
          });
        } else if (statusProgression[currentIndex] === 'driver_arriving') {
          setEstimatedArrival(2);
        } else if (statusProgression[currentIndex] === 'driver_arrived') {
          setEstimatedArrival(0);
        }
      }
    }, 10000); // Change status every 10 seconds for demo

    return () => clearInterval(interval);
  }, [rideData.pickup.coordinates]);

  // Translate texts based on current language
  useEffect(() => {
    const translateTexts = async () => {
      const textsToTranslate = [
        'Track Your Ride',
        'Pickup Location',
        'Destination',
        'Searching for driver...',
        'Driver found! They are on their way.',
        'Driver is arriving',
        'Your driver has arrived!',
        'Ride in progress',
        'Emergency',
        'Cancel Ride',
        'Call Driver',
        'Share Trip'
      ];

      const translated: {[key: string]: string} = {};
      for (const text of textsToTranslate) {
        translated[text] = await translate(text, currentLanguage);
      }
      setTranslatedTexts(translated);
    };

    translateTexts();
  }, [currentLanguage, translate]);

  // Voice announcements for status changes
  useEffect(() => {
    const statusMessages = {
      searching: 'Searching for a driver near you',
      driver_found: 'Great news! A driver has been found and is on their way',
      driver_arriving: 'Your driver is almost here',
      driver_arrived: 'Your driver has arrived at the pickup location',
      in_progress: 'Your ride is now in progress'
    };

    const message = statusMessages[rideStatus as keyof typeof statusMessages];
    if (message && settings.voiceCommands) {
      speak(message);
    }
  }, [rideStatus, settings.voiceCommands, speak]);

  const getStatusInfo = () => {
    const statusConfig = {
      searching: {
        message: translatedTexts['Searching for driver...'] || 'Searching for driver...',
        color: 'var(--warning-color)',
        icon: '🔍'
      },
      driver_found: {
        message: translatedTexts['Driver found! They are on their way.'] || 'Driver found! They are on their way.',
        color: 'var(--primary-color)',
        icon: '🚗'
      },
      driver_arriving: {
        message: translatedTexts['Driver is arriving'] || 'Driver is arriving',
        color: 'var(--info-color)',
        icon: '🏃‍♂️'
      },
      driver_arrived: {
        message: translatedTexts['Your driver has arrived!'] || 'Your driver has arrived!',
        color: 'var(--success-color)',
        icon: '✅'
      },
      in_progress: {
        message: translatedTexts['Ride in progress'] || 'Ride in progress',
        color: 'var(--primary-color)',
        icon: '🛣️'
      }
    };

    return statusConfig[rideStatus as keyof typeof statusConfig] || statusConfig.searching;
  };

  const handleVoiceCommand = (command: string) => {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('cancel')) {
      handleCancelRide();
    } else if (lowerCommand.includes('call') || lowerCommand.includes('phone')) {
      handleCallDriver();
    } else if (lowerCommand.includes('emergency') || lowerCommand.includes('help')) {
      handleEmergency();
    } else if (lowerCommand.includes('back') || lowerCommand.includes('return')) {
      onBack();
    }
  };

  const handleCancelRide = () => {
    triggerHaptic('medium');
    if (settings.voiceCommands) {
      speak('Are you sure you want to cancel this ride?');
    }
    // Add confirmation dialog logic here
  };

  const handleCallDriver = () => {
    triggerHaptic('light');
    if (settings.voiceCommands) {
      speak('Calling your driver');
    }
    // Add call functionality here
  };

  const handleEmergency = () => {
    triggerHaptic('heavy');
    if (settings.voiceCommands) {
      speak('Emergency SOS activated. Contacting emergency services and sharing your location.');
    }
    // Add emergency functionality here
  };

  const statusInfo = getStatusInfo();

  // Create markers for the map
  const markers = [
    {
      position: rideData.pickup.coordinates,
      title: 'Pickup Location',
      icon: 'data:image/svg+xml;base64,' + btoa(`
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="16" cy="28" rx="12" ry="2" fill="#000000" opacity="0.3"/>
          <path d="M16 4C11.6 4 8 7.6 8 12C8 18 16 26 16 26S24 18 24 12C24 7.6 20.4 4 16 4Z" fill="#00d4ff"/>
          <path d="M16 6C12.7 6 10 8.7 10 12C10 16.5 16 23 16 23S22 16.5 22 12C22 8.7 19.3 6 16 6Z" fill="#00b8e6"/>
          <circle cx="16" cy="12" r="4" fill="#ffffff"/>
          <circle cx="16" cy="12" r="2" fill="#00d4ff"/>
        </svg>
      `)
    },
    {
      position: rideData.destination.coordinates,
      title: 'Destination',
      icon: 'data:image/svg+xml;base64,' + btoa(`
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="16" cy="28" rx="12" ry="2" fill="#000000" opacity="0.3"/>
          <path d="M16 4C11.6 4 8 7.6 8 12C8 18 16 26 16 26S24 18 24 12C24 7.6 20.4 4 16 4Z" fill="#ff4757"/>
          <path d="M16 6C12.7 6 10 8.7 10 12C10 16.5 16 23 16 23S22 16.5 22 12C22 8.7 19.3 6 16 6Z" fill="#ff3742"/>
          <circle cx="16" cy="12" r="4" fill="#ffffff"/>
          <circle cx="16" cy="12" r="2" fill="#ff4757"/>
        </svg>
      `)
    }
  ];

  // Add driver location if available
  if (driverLocation) {
    markers.push({
      position: driverLocation,
      title: 'Driver Location',
      icon: 'data:image/svg+xml;base64,' + btoa(`
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="20" cy="35" rx="16" ry="3" fill="#000000" opacity="0.2"/>
          <path d="M 6 18 C 6 16 7 14 9 13 L 12 11 C 13 10 14 10 15 10 L 25 10 C 26 10 27 10 28 11 L 31 13 C 33 14 34 16 34 18 L 34 26 C 34 27 33 28 32 28 L 31 28 C 31 30 29 32 27 32 C 25 32 23 30 23 28 L 17 28 C 17 30 15 32 13 32 C 11 32 9 30 9 28 L 8 28 C 7 28 6 27 6 26 Z" fill="#1a1a1a"/>
          <rect x="18" y="8" width="4" height="2" rx="1" fill="#00d4ff" opacity="0.9"/>
        </svg>
      `)
    });
  }

  return (
    <div className="track-location-page" style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <VoiceControl onVoiceCommand={handleVoiceCommand} />
      
      {/* Header */}
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <button
            onClick={onBack}
            className="btn btn-secondary"
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              color: 'var(--primary-color)',
              transition: 'all 0.3s ease'
            }}
            title="Go Back"
          >
            <ArrowLeft size={22} />
          </button>
          <h1 style={{ 
            fontSize: settings.largeText ? '2.5rem' : '2rem',
            fontWeight: '800',
            margin: 0,
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            {translatedTexts['Track Your Ride'] || 'Track Your Ride'}
          </h1>
        </div>

        {/* Status Banner */}
        <div 
          className="status-banner card"
          style={{
            background: statusInfo.color,
            color: 'white',
            padding: '1.5rem',
            textAlign: 'center',
            borderRadius: 'var(--border-radius-lg)',
            marginBottom: '2rem'
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{statusInfo.icon}</div>
          <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem' }}>{statusInfo.message}</h2>
          {estimatedArrival > 0 && (
            <p style={{ margin: 0, fontSize: '1.1rem', opacity: 0.9 }}>
              ETA: {estimatedArrival} minutes
            </p>
          )}
        </div>
      </div>

      {/* Trip Details */}
      <div className="trip-details grid grid-2" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="location-card card glass-effect" style={{ padding: '1.5rem' }}>
          <h3 style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            marginBottom: '1rem',
            color: 'var(--success-color)'
          }}>
            <MapPin size={24} />
            {translatedTexts['Pickup Location'] || 'Pickup Location'}
          </h3>
          <p style={{ 
            margin: 0, 
            fontSize: '1.1rem',
            color: 'var(--text-color)',
            lineHeight: '1.5'
          }}>
            {rideData.pickup.address}
          </p>
        </div>

        <div className="location-card card glass-effect" style={{ padding: '1.5rem' }}>
          <h3 style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            marginBottom: '1rem',
            color: 'var(--error-color)'
          }}>
            <Navigation size={24} />
            {translatedTexts['Destination'] || 'Destination'}
          </h3>
          <p style={{ 
            margin: 0, 
            fontSize: '1.1rem',
            color: 'var(--text-color)',
            lineHeight: '1.5'
          }}>
            {rideData.destination.address}
          </p>
        </div>
      </div>

      {/* Map */}
      <div className="map-section card glass-effect" style={{ padding: '1rem', marginBottom: '2rem' }}>
        <h3 style={{ 
          fontSize: '1.3rem', 
          fontWeight: '600', 
          marginBottom: '1rem',
          textAlign: 'center'
        }}>
          🗺️ Live Tracking
        </h3>
        <div style={{ 
          borderRadius: 'var(--border-radius-lg)', 
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <GoogleMap
            apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || ''}
            center={driverLocation || rideData.pickup.coordinates}
            zoom={14}
            markers={markers}
            directions={{
              origin: rideData.pickup.coordinates,
              destination: rideData.destination.coordinates
            }}
            style={{ height: '400px', width: '100%' }}
          />
        </div>
      </div>

      {/* Driver Info (shown when driver is found) */}
      {(rideStatus !== 'searching') && (
        <div className="driver-info card glass-effect" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.3rem' }}>Your Driver</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{
              width: '80px',
              height: '80px',
              background: 'var(--gradient-primary)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem'
            }}>
              👨‍💼
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.3rem' }}>Rajesh Kumar</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Star size={18} style={{ color: 'var(--warning-color)' }} />
                <span style={{ fontSize: '1rem' }}>4.8 (127 rides)</span>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1rem' }}>
                Toyota Innova • KA-01-AB-1234
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Trip Stats */}
      <div className="trip-stats grid grid-3" style={{ gap: '1rem', marginBottom: '2rem' }}>
        <div className="stat-card card glass-effect" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <Clock size={32} style={{ color: 'var(--primary-color)', marginBottom: '0.75rem' }} />
          <div style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>
            {Math.round(rideData.estimatedDuration)} min
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Duration</div>
        </div>

        <div className="stat-card card glass-effect" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <Navigation size={32} style={{ color: 'var(--success-color)', marginBottom: '0.75rem' }} />
          <div style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>
            {rideData.estimatedDistance.toFixed(1)} km
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Distance</div>
        </div>

        <div className="stat-card card glass-effect" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <DollarSign size={32} style={{ color: 'var(--accent-color)', marginBottom: '0.75rem' }} />
          <div style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>
            ₹{rideData.estimatedFare}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Fare</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons grid grid-2" style={{ gap: '1rem' }}>
        <button 
          className="btn btn-secondary"
          style={{ 
            padding: '1.25rem',
            fontSize: '1rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
          onClick={handleCallDriver}
        >
          <Phone size={20} />
          {translatedTexts['Call Driver'] || 'Call Driver'}
        </button>

        <button 
          className="btn btn-primary"
          style={{ 
            padding: '1.25rem',
            fontSize: '1rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
          onClick={() => triggerHaptic('light')}
        >
          <Share2 size={20} />
          {translatedTexts['Share Trip'] || 'Share Trip'}
        </button>

        <button 
          className="btn btn-warning"
          style={{ 
            padding: '1.25rem',
            fontSize: '1rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
          onClick={handleEmergency}
        >
          🆘 {translatedTexts['Emergency'] || 'Emergency'}
        </button>

        <button 
          className="btn btn-outline"
          style={{ 
            padding: '1.25rem',
            fontSize: '1rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
          onClick={handleCancelRide}
        >
          {translatedTexts['Cancel Ride'] || 'Cancel Ride'}
        </button>
      </div>
    </div>
  );
};

export default TrackLocationPage;
