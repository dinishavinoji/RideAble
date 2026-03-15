import React from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Eye, Contrast, MousePointer, Volume2, Users } from 'lucide-react';
import { access } from 'fs';


const AccessibilitySettings: React.FC = () => {
  const { settings, updateSettings, triggerHaptic, speak } = useAccessibility();

  const accessibilityOptions = [
    {
      id: 'largeText',
      name: 'Large Text',
      description: 'Increase text size for better readability',
      icon: Eye,
      category: 'Visual'
    },
    {
      id: 'highContrast',
      name: 'High Contrast Mode',
      description: 'High contrast colors for better visibility',
      icon: Contrast,
      category: 'Visual'
    },
    {
      id: 'voiceCommands',
      name: 'Voice Commands',
      description: 'Audio guidance and announcements',
      icon: Volume2,
      category: 'Visual'
    },
    {
      id: 'wheelchairAccessible',
      name: 'Wheelchair Accessible Rides',
      description: 'Filter for vehicles with wheelchair accessibility',
      category: 'Physical'
    },
    {
      id: 'womenOnlyRides',
      name: 'Women Only Rides',
      description: 'Request rides with female drivers only',
      icon: Users,
      category: 'Safety'
    }
  ];

  const handleToggle = (optionId: string) => {
    triggerHaptic('medium');
    const currentValue = settings[optionId as keyof typeof settings];
    updateSettings({ [optionId]: !currentValue });
    
    if (settings.voiceCommands) {
      const option = accessibilityOptions.find(opt => opt.id === optionId);
      speak(`${option?.name} ${!currentValue ? 'enabled' : 'disabled'}`);
    }
  };

  const handleLanguageChange = (language: string) => {
    triggerHaptic('light');
    updateSettings({ language });
    if (settings.voiceCommands) {
      speak(`Language changed to ${language}`);
    }
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी (Hindi)' },
    { code: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
    { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
    { code: 'ml', name: 'മലയാളം (Malayalam)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'ur', name: 'اردو (Urdu)' }
  ];

  const categories = {
    Visual: accessibilityOptions.filter(opt => opt.category === 'Visual'),
    Physical: accessibilityOptions.filter(opt => opt.category === 'Physical'),
    Safety: accessibilityOptions.filter(opt => opt.category === 'Safety')
  };

  return (
    <div className="accessibility-settings">
      <div className="settings-header mb-4">
        <h2>Accessibility Settings</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Customize your experience for better accessibility and usability
        </p>
      </div>

      {/* Language Selection */}
      <div className="language-section card mb-4">
        <h3 style={{ marginBottom: '1rem' }}>Language Preference</h3>
        <div className="language-options" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`language-option ${settings.language === lang.code ? 'selected' : ''}`}
              style={{
                padding: '0.5rem 1rem',
                border: settings.language === lang.code ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius)',
                background: settings.language === lang.code ? 'var(--bg-secondary)' : 'var(--bg-color)',
                color: 'var(--text-color)',
                cursor: 'pointer',
                transition: 'var(--transition)',
                fontSize: '0.9rem'
              }}
            >
              {lang.name}
            </button>
          ))}
        </div>
      </div>

      {/* Accessibility Features by Category */}
      {Object.entries(categories).map(([category, options]) => (
        <div key={category} className="category-section card mb-4">
          <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>
            {category} Features
          </h3>
          <div className="options-grid" style={{ display: 'grid', gap: '1rem' }}>
            {options.map((option) => {
              const Icon = option.icon;
              const isEnabled = settings[option.id as keyof typeof settings];
              
              return (
                <div
                  key={option.id}
                  className="option-item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem',
                    border: isEnabled ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius)',
                    background: isEnabled ? 'var(--bg-secondary)' : 'var(--bg-color)',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                  onClick={() => handleToggle(option.id)}
                >
                  <div style={{
                    background: isEnabled ? 'var(--primary-color)' : 'var(--text-secondary)',
                    color: 'white',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'var(--transition)'
                  }}>
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 0.25rem 0' }}>{option.name}</h4>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {option.description}
                    </p>
                  </div>
                  
                  <div style={{
                    width: '50px',
                    height: '25px',
                    background: isEnabled ? 'var(--primary-color)' : 'var(--border-color)',
                    borderRadius: '25px',
                    position: 'relative',
                    transition: 'var(--transition)'
                  }}>
                    <div style={{
                      width: '21px',
                      height: '21px',
                      background: 'white',
                      borderRadius: '50%',
                      position: 'absolute',
                      top: '2px',
                      left: isEnabled ? '27px' : '2px',
                      transition: 'var(--transition)',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Voice Commands Demo */}
      {settings.voiceCommands && (
        <div className="voice-demo card">
          <h3 style={{ marginBottom: '1rem' }}>Voice Commands Demo</h3>
          <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
            Try these voice commands to navigate the app:
          </p>
          <div className="voice-commands" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            {[
              'Book a ride',
              'Track my ride',
              'View ride history',
              'Add money to wallet',
              'Enable large text',
              'Call emergency'
            ].map((command) => (
              <div
                key={command}
                style={{
                  padding: '0.75rem',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--border-radius)',
                  textAlign: 'center',
                  fontSize: '0.9rem',
                  color: 'var(--text-color)'
                }}
              >
                "{command}"
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Accessibility Tips */}
      <div className="accessibility-tips card">
        <h3 style={{ marginBottom: '1rem' }}>Accessibility Tips</h3>
        <div className="tips-list" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
            <li>Use voice commands to navigate hands-free</li>
            <li>Large text mode makes the app easier to read</li>
            <li>High contrast mode improves visibility in bright conditions</li>
            <li>Women-only rides provide an extra layer of safety</li>
            <li>Wheelchair accessible rides ensure mobility for all users</li>
            <li>The SOS button is always available for emergencies</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AccessibilitySettings;
