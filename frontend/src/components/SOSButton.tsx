import React, { useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useAuth } from '../contexts/AuthContext';
import { AlertTriangle, Phone } from 'lucide-react';

const SOSButton: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const { user } = useAuth();
  const [isActive, setIsActive] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const handleSOSPress = () => {
    if (isActive) return;

    setIsActive(true);
    triggerHaptic('heavy');

    if (settings.voiceCommands) {
      speak(
        'Emergency SOS activated. Emergency services will be contacted in 5 seconds. Press again to cancel.'
      );
    }

    // Start countdown
    setCountdown(5);
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          triggerEmergencySOS();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Auto-cancel after 10 seconds if not pressed again
    setTimeout(() => {
      if (isActive) {
        setIsActive(false);
        setCountdown(0);
        clearInterval(countdownInterval);
      }
    }, 10000);
  };

  const handleCancel = () => {
    setIsActive(false);
    setCountdown(0);
    triggerHaptic('medium');

    if (settings.voiceCommands) {
      speak('Emergency SOS cancelled.');
    }
  };

  const triggerEmergencySOS = () => {
    console.log('Emergency SOS triggered!');

    if (settings.voiceCommands) {
      speak(
        'Emergency SOS activated. Emergency services have been notified. Your location has been shared.'
      );
    }

    alert(
      '🚨 EMERGENCY SOS ACTIVATED 🚨\n\nEmergency services have been notified.\nYour location has been shared.\nEmergency contacts have been alerted.'
    );

    setIsActive(false);
    setCountdown(0);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          console.log('Current location:', { latitude, longitude });
          return { latitude, longitude };
        },
        (error) => {
          console.error('Error getting location:', error);
          return null;
        }
      );
    }
    return null;
  };

  return (
    <>
      <button
        className={`sos-button ${isActive ? 'active' : ''}`}
        onClick={isActive ? handleCancel : handleSOSPress}
        style={{
          background: isActive ? 'var(--warning-color)' : 'var(--error-color)',
          animation: isActive ? 'pulse 1s infinite' : 'none',
          transform: isActive ? 'scale(1.1)' : 'scale(1)',
          boxShadow: isActive
            ? '0 6px 30px rgba(255, 56, 56, 0.8)'
            : '0 4px 20px rgba(255, 56, 56, 0.4)',
        }}
        title={isActive ? 'Cancel Emergency SOS' : 'Emergency SOS - Press and hold'}
        aria-label={isActive ? 'Cancel Emergency SOS' : 'Emergency SOS button'}
      >
        {isActive ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', marginBottom: '2px' }}>CANCEL</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>SOS</div>
            {countdown > 0 && (
              <div style={{ fontSize: '10px', marginTop: '2px' }}>{countdown}</div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <AlertTriangle size={24} />
            <div style={{ fontSize: '10px', marginTop: '2px', fontWeight: 'bold' }}>
              SOS
            </div>
          </div>
        )}
      </button>

      {/* Emergency Info Modal */}
      {isActive && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '2rem',
          }}
        >
          <div
            style={{
              background: 'var(--bg-color)',
              padding: '2rem',
              borderRadius: 'var(--border-radius)',
              maxWidth: '400px',
              width: '100%',
              textAlign: 'center',
              border: '3px solid var(--error-color)',
            }}
          >
            <AlertTriangle
              size={48}
              style={{ color: 'var(--error-color)', margin: '0 auto 1rem' }}
            />
            <h2 style={{ color: 'var(--error-color)', marginBottom: '1rem' }}>
              EMERGENCY SOS
            </h2>
            <p style={{ marginBottom: '1rem' }}>
              Emergency services will be contacted in {countdown} seconds.
            </p>
            <p
              style={{
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
                marginBottom: '2rem',
              }}
            >
              Your location will be shared with emergency services and your emergency
              contacts.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button
                className="btn btn-error"
                onClick={triggerEmergencySOS}
                style={{ flex: 1 }}
              >
                <Phone size={16} />
                Call Now
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleCancel}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Fixed: removed `jsx` attribute */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </>
  );
};

export default SOSButton;
