import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useVoice } from '../contexts/VoiceContext';
import RideCard from '../components/RideCard';
import RideMapBooking from '../components/RideMapBooking';
import RideTracking from '../components/RideTracking';
import RideHistory from '../components/RideHistory';
import PaymentOptions from '../components/PaymentOptions';
import TrackLocationPage from './TrackLocationPage';
import VoiceControl from '../components/VoiceControl';
import { useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  CreditCard, 
  History, 
  Navigation,
  Car,
  Users,
  Share2
} from 'lucide-react';

const UserPage: React.FC = () => {
  const { user } = useAuth();
  const { settings, triggerHaptic, speak } = useAccessibility();
  const { speak: voiceSpeak, translate, currentLanguage } = useVoice();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('book');
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [showTrackingPage, setShowTrackingPage] = useState(false);

  useEffect(() => {
    if (settings.voiceCommands) {
      speak('Welcome to Rideable. You can book rides, track your journey, and manage your account.');
    }
  }, [settings.voiceCommands, speak]);

  // Listen for voice commands
  useEffect(() => {
    const handleVoiceCommand = (event: CustomEvent) => {
      const { action } = event.detail;
      switch (action) {
        case 'bookRide':
          setActiveTab('book');
          setShowTrackingPage(false);
          break;
        case 'trackRide':
          setActiveTab('track');
          setShowTrackingPage(false);
          break;
        case 'rideHistory':
          setActiveTab('history');
          setShowTrackingPage(false);
          break;
        case 'payments':
          setActiveTab('payments');
          setShowTrackingPage(false);
          break;
        case 'emergency':
          handleEmergency();
          break;
      }
    };

    window.addEventListener('voiceCommand', handleVoiceCommand as EventListener);
    return () => window.removeEventListener('voiceCommand', handleVoiceCommand as EventListener);
  }, []);

  const handleTabChange = (tab: string) => {
    triggerHaptic('light');
    setActiveTab(tab);
    setShowTrackingPage(false);
    if (settings.voiceCommands) {
      speak(`Switched to ${tab} tab`);
    }
  };

  const handleEmergency = () => {
    triggerHaptic('heavy');
    if (settings.voiceCommands) {
      speak('Emergency SOS activated. Emergency services have been notified.');
    }
    // Add emergency functionality here
  };

  const rideTypes = [
    {
      id: 'normal',
      name: 'Normal Ride',
      icon: Car,
      description: 'Standard ride service',
      price: '₹50 base + ₹8/km',
      estimatedTime: '5-10 min',
      features: ['Standard vehicle', 'Professional driver', 'Safe & reliable']
    },
    {
      id: 'carpool',
      name: 'Carpool',
      icon: Users,
      description: 'Share your ride with others',
      price: '₹30 base + ₹5/km',
      estimatedTime: '10-15 min',
      features: ['Shared ride', 'Eco-friendly', 'Cost-effective']
    },
    {
      id: 'ride_sharing',
      name: 'Ride Sharing',
      icon: Share2,
      description: 'Share your own vehicle',
      price: '₹40 base + ₹6/km',
      estimatedTime: '8-12 min',
      features: ['Peer-to-peer', 'Flexible timing', 'Community driven']
    }
  ];

  const tabs = [
    { id: 'book', label: 'Book Ride', icon: MapPin },
    { id: 'track', label: 'Track Ride', icon: Navigation },
    { id: 'history', label: 'Ride History', icon: History },
    { id: 'payments', label: 'Payments', icon: CreditCard }
  ];

  if (!user) {
    return (
      <div className="flex-center" style={{ minHeight: '60vh' }}>
        <div className="card text-center">
          <h2>Please login to access user features</h2>
          <p>You need to be logged in to book rides and access your account.</p>
        </div>
      </div>
    );
  }

  // Show tracking page when ride is booked
  if (showTrackingPage && currentRide) {
    return (
      <TrackLocationPage 
        rideData={currentRide}
        onBack={() => {
          setShowTrackingPage(false);
          setActiveTab('track');
        }}
      />
    );
  }

  return (
    <div className="user-page">
      <VoiceControl />
      <div className="page-header mb-4">
        <h1>Welcome back, {user.name}!</h1>
        <p>Choose your ride and get going</p>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation mb-4" style={{ 
        display: 'flex', 
        gap: '1rem', 
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '2rem'
      }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 1.5rem',
                border: 'none',
                background: activeTab === tab.id ? 'var(--primary-color)' : 'transparent',
                color: activeTab === tab.id ? 'white' : 'var(--text-color)',
                borderRadius: 'var(--border-radius) var(--border-radius) 0 0',
                cursor: 'pointer',
                transition: 'var(--transition)',
                borderBottom: activeTab === tab.id ? '3px solid var(--primary-color)' : '3px solid transparent'
              }}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'book' && (
          <div className="book-ride-section">
            <div className="grid grid-3">
              {rideTypes.map((rideType) => (
                <RideCard
                  key={rideType.id}
                  rideType={rideType}
                  onSelect={() => {
                    triggerHaptic('medium');
                    // Handle ride type selection
                  }}
                />
              ))}
            </div>
            
            {/* Accessibility Booking Button */}
            <div className="accessibility-booking-cta" style={{ 
              marginTop: '2rem',
              padding: '1.5rem',
              background: 'var(--gradient-success)',
              borderRadius: 'var(--border-radius-lg)',
              textAlign: 'center',
              color: 'white'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.3rem' }}>
                ♿ Need Accessible Transportation?
              </h3>
              <p style={{ margin: '0 0 1.5rem 0', opacity: 0.9 }}>
                Book rides with wheelchair ramps, extra space, guide dog access, and more accessibility features
              </p>
              <button
                onClick={() => navigate('/accessibility-booking')}
                className="btn"
                style={{
                  background: 'white',
                  color: 'var(--success-color)',
                  padding: '1rem 2rem',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  border: 'none',
                  borderRadius: 'var(--border-radius)'
                }}
              >
                🚗 Book Accessible Ride
              </button>
            </div>
            
            <div className="mt-4">
              <RideMapBooking 
                apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || ''} 
                onBookRide={(rideData) => {
                  console.log('Ride booked:', rideData);
                  setCurrentRide(rideData);
                  setShowTrackingPage(true);
                  triggerHaptic('medium');
                  if (settings.voiceCommands) {
                    speak('Ride booked successfully! Navigating to tracking page.');
                  }
                }}
              />
            </div>
          </div>
        )}

        {activeTab === 'track' && (
          <div className="track-ride-section">
            {currentRide ? (
              <RideTracking ride={currentRide} apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || ''} />
            ) : (
              <div className="card text-center">
                <Navigation size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem' }} />
                <h3>No Active Ride</h3>
                <p>You don't have any active rides at the moment.</p>
                <button 
                  className="btn mt-2"
                  onClick={() => handleTabChange('book')}
                >
                  Book a Ride
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="ride-history-section">
            <RideHistory />
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="payments-section">
            <PaymentOptions />
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions mt-4" style={{
        position: 'fixed',
        bottom: '100px',
        right: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        zIndex: 1000
      }}>
        {settings.womenOnlyRides && (
          <button
            className="btn btn-secondary"
            style={{ 
              borderRadius: '50%', 
              width: '60px', 
              height: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Women Only Ride"
            onClick={() => triggerHaptic('medium')}
          >
            👩
          </button>
        )}
        
        <button
          className="btn btn-warning"
          style={{ 
            borderRadius: '50%', 
            width: '60px', 
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Emergency SOS"
          onClick={() => {
            triggerHaptic('heavy');
            // Handle SOS
          }}
        >
          🆘
        </button>
      </div>
    </div>
  );
};

export default UserPage;
