import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useVoice } from '../contexts/VoiceContext';
import { 
  User, 
  Car, 
  Accessibility, 
  Settings, 
  LogOut, 
  Sun, 
  Moon, 
  Contrast,
  Wallet,
  Bell,
  Mic,
  MicOff,
  Volume2,
  ArrowLeft
} from 'lucide-react';

const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { settings, updateSettings, triggerHaptic } = useAccessibility();
  const { isListening, startListening, stopListening, speak } = useVoice();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleLogout = () => {
    triggerHaptic('medium');
    logout();
  };

  const handleThemeToggle = () => {
    triggerHaptic('light');
    toggleTheme();
  };

  // Voice command handlers
  const handleMicrophoneToggle = () => {
    triggerHaptic('medium');
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Text-to-Speech handler
  const handleSpeakerClick = () => {
    triggerHaptic('light');
    setIsSpeaking(true);
    speak("Welcome to Rideable - Your accessible ride booking platform");
    
    // Reset speaking state after a delay
    setTimeout(() => {
      setIsSpeaking(false);
    }, 3000);
  };

  // Back navigation handler
  const handleBackNavigation = () => {
    triggerHaptic('light');
    navigate(-1);
  };

  // Check if back button should be shown (not on login/register pages)
  const showBackButton = location.pathname !== '/login' && location.pathname !== '/register' && location.pathname !== '/';

  const getThemeIcon = () => {
    switch (theme) {
      case 'light':
        return <Sun size={20} />;
      case 'dark':
        return <Moon size={20} />;
      case 'high-contrast':
        return <Contrast size={20} />;
      default:
        return <Sun size={20} />;
    }
  };

  const navItems = [
    { path: '/user', label: 'User', icon: User, description: 'Book rides and manage your account' },
    { path: '/driver', label: 'Driver', icon: Car, description: 'Driver dashboard and earnings' },
    { path: '/accessibility', label: 'Accessibility', icon: Accessibility, description: 'Accessibility features and settings' },
  ];

  if (user?.role === 'admin') {
    navItems.push({ path: '/admin', label: 'Admin', icon: Settings, description: 'Admin panel and management' });
  }

  return (
    <nav className="navbar" style={{ 
      background: 'var(--bg-color)', 
      borderBottom: '1px solid var(--border-color)',
      padding: '1rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow)'
    }}>
      <div className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Interactive Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Back Arrow Icon */}
          {showBackButton && (
            <button
              onClick={handleBackNavigation}
              className="interactive-icon"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: 'none',
                background: 'rgba(255, 255, 255, 0.1)',
                color: 'var(--primary-color)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(10px)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.1)';
                e.currentTarget.style.background = 'var(--primary-color)';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.color = 'var(--primary-color)';
              }}
              aria-label="Go back to previous page"
              title="Go back"
            >
              <ArrowLeft size={20} />
            </button>
          )}

          {/* Microphone Icon */}
          <button
            onClick={handleMicrophoneToggle}
            className="interactive-icon"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              border: 'none',
              background: isListening ? 'var(--error-color)' : 'rgba(255, 255, 255, 0.1)',
              color: isListening ? 'white' : 'var(--primary-color)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(10px)',
              boxShadow: isListening ? '0 0 0 3px rgba(239, 68, 68, 0.3)' : 'none',
              animation: isListening ? 'pulse 1.5s infinite' : 'none'
            }}
            onMouseEnter={(e) => {
              if (!isListening) {
                e.currentTarget.style.transform = 'scale(1.1)';
                e.currentTarget.style.background = 'var(--primary-color)';
                e.currentTarget.style.color = 'white';
              }
            }}
            onMouseLeave={(e) => {
              if (!isListening) {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.color = 'var(--primary-color)';
              }
            }}
            aria-label={isListening ? "Stop voice commands" : "Start voice commands"}
            title={isListening ? "Stop listening" : "Start voice commands"}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          {/* Speaker Icon */}
          <button
            onClick={handleSpeakerClick}
            className="interactive-icon"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              border: 'none',
              background: isSpeaking ? 'var(--success-color)' : 'rgba(255, 255, 255, 0.1)',
              color: isSpeaking ? 'white' : 'var(--primary-color)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(10px)',
              boxShadow: isSpeaking ? '0 0 0 3px rgba(34, 197, 94, 0.3)' : 'none',
              animation: isSpeaking ? 'pulse 1.5s infinite' : 'none'
            }}
            onMouseEnter={(e) => {
              if (!isSpeaking) {
                e.currentTarget.style.transform = 'scale(1.1)';
                e.currentTarget.style.background = 'var(--success-color)';
                e.currentTarget.style.color = 'white';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSpeaking) {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.color = 'var(--primary-color)';
              }
            }}
            aria-label="Text to speech - Welcome message"
            title="Play welcome message"
          >
            <Volume2 size={20} />
          </button>
        </div>

        <Link to="/" style={{ 
          textDecoration: 'none', 
          color: 'var(--primary-color)', 
          fontSize: '1.5rem', 
          fontWeight: 'bold' 
        }}>
          🚗 Rideable
        </Link>
      </div>

      <div className="navbar-nav" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${isActive ? 'active' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                textDecoration: 'none',
                color: isActive ? 'var(--primary-color)' : 'var(--text-color)',
                borderRadius: 'var(--border-radius)',
                transition: 'var(--transition)',
                background: isActive ? 'var(--bg-secondary)' : 'transparent',
                border: isActive ? '1px solid var(--primary-color)' : '1px solid transparent'
              }}
              onClick={() => triggerHaptic('light')}
              title={item.description}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user && (
          <>
            <div className="user-info" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Wallet size={16} />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                ₹{user.wallet.balance.toFixed(2)}
              </span>
            </div>
            
            <div className="user-menu" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-color)' }}>
                {user.name}
              </span>
              <span style={{ 
                fontSize: '0.8rem', 
                color: 'var(--text-secondary)',
                background: 'var(--bg-secondary)',
                padding: '0.2rem 0.5rem',
                borderRadius: 'var(--border-radius)',
                textTransform: 'capitalize'
              }}>
                {user.role}
              </span>
            </div>
          </>
        )}

        <button
          onClick={handleThemeToggle}
          className="btn btn-secondary"
          style={{ padding: '0.5rem' }}
          title={`Switch to ${theme === 'light' ? 'dark' : theme === 'dark' ? 'high contrast' : 'light'} theme`}
        >
          {getThemeIcon()}
        </button>

        {user ? (
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            title="Logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/login" className="btn btn-secondary">
              Login
            </Link>
            <Link to="/register" className="btn">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
