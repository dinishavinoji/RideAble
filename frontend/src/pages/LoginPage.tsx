import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { settings, triggerHaptic, speak } = useAccessibility();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    triggerHaptic('light');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    triggerHaptic('medium');

    try {
      await login(formData.email, formData.password);
      if (settings.voiceCommands) {
        speak('Login successful. Welcome to Rideable!');
      }
      navigate('/user');
    } catch (error: any) {
      setError(error.message);
      triggerHaptic('heavy');
      if (settings.voiceCommands) {
        speak('Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
    triggerHaptic('light');
  };

  return (
    <div className="login-page flex-center" style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--bg-color) 0%, var(--bg-secondary) 100%)',
      padding: '2rem'
    }}>
      <div className="login-container card" style={{
        padding: '3rem',
        width: '100%',
        maxWidth: '400px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="login-header text-center mb-4">
          <h1 className="gradient-text" style={{ 
            marginBottom: '0.5rem',
            fontSize: settings.largeText ? '2.5rem' : '2rem',
            fontWeight: '700'
          }}>
            🚗 Rideable
          </h1>
          <h2 className="text-primary mb-2" style={{ fontSize: settings.largeText ? '1.5rem' : '1.25rem' }}>
            Welcome Back
          </h2>
          <p className="text-secondary">
            Sign in to your account to continue
          </p>
        </div>

        {error && (
          <div className="error-message text-center mb-3 p-3 rounded" style={{
            background: 'var(--error-color)',
            color: 'white',
            boxShadow: 'var(--shadow)'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="input-label text-primary">Email Address</label>
            <div className="input-wrapper" style={{ position: 'relative' }}>
              <Mail 
                size={0} 
                className="text-secondary"
                style={{ 
                  position: 'absolute', 
                  left: '16px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  zIndex: 1
                }} 
              />
              <input
                type="email"
                name="email"
                className="input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange}
                required
                style={{ 
                  paddingLeft: '1rem',
                  fontSize: settings.largeText ? '1.1em' : '1em'
                }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label text-primary">Password</label>
            <div className="input-wrapper" style={{ position: 'relative' }}>
              <Lock 
                size={0} 
                className="text-secondary"
                style={{ 
                  position: 'absolute', 
                  left: '16px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  zIndex: 1
                }} 
              />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                required
                style={{ 
                  paddingLeft: '1rem',
                  paddingRight: '1rem',
                  fontSize: settings.largeText ? '1.1em' : '1em'
                }}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="text-secondary"
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  zIndex: 1
                }}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-large btn-gradient"
            disabled={loading}
            style={{
              width: '100%',
              marginTop: '1.5rem',
              fontSize: settings.largeText ? '1.2em' : '1em',
              padding: settings.largeText ? '1.2rem 2rem' : '1rem 1.5rem'
            }}
          >
            {loading ? <div className="loading"></div> : 'Sign In'}
          </button>
        </form>

        <div className="login-footer text-center mt-4">
          <p className="text-secondary">
            Don't have an account?{' '}
            <Link 
              to="/register" 
              className="text-primary"
              style={{ 
                textDecoration: 'none',
                fontWeight: '600'
              }}
              onClick={() => triggerHaptic('light')}
            >
              Sign up here
            </Link>
          </p>
        </div>

        {/* Accessibility Features */}
        <div className="accessibility-features mt-4 p-3 rounded" style={{
          background: 'var(--bg-tertiary)',
          fontSize: '0.8rem'
        }}>
          <h4 className="text-primary mb-2" style={{ fontSize: '0.9rem' }}>Accessibility Features:</h4>
          <ul className="text-secondary" style={{ margin: 0, paddingLeft: '1rem' }}>
            <li>Voice commands and audio feedback</li>
            <li>Large text and high contrast options</li>
            <li>Haptic feedback for interactions</li>
            <li>Wheelchair accessible ride options</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
