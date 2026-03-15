import React, { useState, useEffect } from 'react';
import { useVoice } from '../contexts/VoiceContext';
import { Mic, MicOff, Volume2, VolumeX, Globe } from 'lucide-react';

interface VoiceControlProps {
  onVoiceCommand?: (command: string) => void;
}

const VoiceControl: React.FC<VoiceControlProps> = ({ onVoiceCommand }) => {
  const {
    isListening,
    transcript,
    currentLanguage,
    availableLanguages,
    startListening,
    stopListening,
    speak,
    setLanguage,
    isSupported
  } = useVoice();

  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);

  useEffect(() => {
    if (transcript && onVoiceCommand) {
      onVoiceCommand(transcript);
    }
  }, [transcript, onVoiceCommand]);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const toggleSpeech = () => {
    setIsSpeechEnabled(!isSpeechEnabled);
    if (isSpeechEnabled) {
      speak('Speech disabled');
    }
  };

  const handleLanguageChange = (langCode: string) => {
    setLanguage(langCode);
    setShowLanguageSelector(false);
    const selectedLang = availableLanguages.find(lang => lang.code === langCode);
    if (isSpeechEnabled && selectedLang) {
      speak(`Language changed to ${selectedLang.name}`, langCode);
    }
  };

  const currentLangInfo = availableLanguages.find(lang => lang.code === currentLanguage);

  if (!isSupported) {
    return null;
  }

  return (
    <div className="voice-control" style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
      alignItems: 'flex-end'
    }}>
      {/* Voice Commands Help */}
      {isListening && (
        <div className="voice-feedback card" style={{
          background: 'rgba(0, 212, 255, 0.9)',
          color: 'white',
          padding: '1rem',
          borderRadius: 'var(--border-radius)',
          maxWidth: '300px',
          backdropFilter: 'blur(10px)',
          animation: 'pulse 2s infinite'
        }}>
          <div style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
            🎤 Listening... Try saying:
          </div>
          <ul style={{ fontSize: '0.8rem', margin: 0, paddingLeft: '1rem' }}>
            <li>"Book a ride"</li>
            <li>"Track my ride"</li>
            <li>"Show history"</li>
            <li>"Emergency help"</li>
          </ul>
          {transcript && (
            <div style={{ 
              marginTop: '0.5rem', 
              padding: '0.5rem',
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}>
              "{transcript}"
            </div>
          )}
        </div>
      )}

      {/* Language Selector */}
      {showLanguageSelector && (
        <div className="language-selector card" style={{
          background: 'white',
          padding: '1rem',
          borderRadius: 'var(--border-radius)',
          boxShadow: 'var(--shadow-lg)',
          maxHeight: '300px',
          overflowY: 'auto',
          minWidth: '200px'
        }}>
          <h4 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>Select Language</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {availableLanguages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`btn ${currentLanguage === lang.code ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem',
                  fontSize: '0.9rem',
                  justifyContent: 'flex-start'
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{lang.flag}</span>
                <span>{lang.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {/* Language Button */}
        <button
          onClick={() => setShowLanguageSelector(!showLanguageSelector)}
          className="btn btn-secondary"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}
          title={`Current: ${currentLangInfo?.name}`}
        >
          <Globe size={22} style={{ color: 'var(--primary-color)' }} />
          <span style={{
            position: 'absolute',
            top: '-8px',
            right: '-8px',
            fontSize: '1.2rem',
            background: 'white',
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
          }}>
            {currentLangInfo?.flag}
          </span>
        </button>

        {/* Speech Toggle */}
        <button
          onClick={toggleSpeech}
          className={`btn ${isSpeechEnabled ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isSpeechEnabled 
              ? 'linear-gradient(135deg, var(--primary-color), var(--accent-color))' 
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: `2px solid ${isSpeechEnabled ? 'var(--primary-color)' : 'rgba(255, 255, 255, 0.3)'}`,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            color: isSpeechEnabled ? 'white' : 'var(--text-color)'
          }}
          title={isSpeechEnabled ? 'Disable Speech' : 'Enable Speech'}
        >
          {isSpeechEnabled ? <Volume2 size={22} /> : <VolumeX size={22} />}
        </button>

        {/* Voice Recognition Toggle */}
        <button
          onClick={toggleListening}
          className={`btn ${isListening ? 'btn-warning' : 'btn-primary'}`}
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isListening 
              ? 'linear-gradient(135deg, #ff6b6b, #ff8e53)' 
              : 'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
            backdropFilter: 'blur(10px)',
            border: `3px solid ${isListening ? '#ff6b6b' : 'var(--primary-color)'}`,
            boxShadow: isListening 
              ? '0 0 0 4px rgba(255, 107, 107, 0.3), 0 8px 32px rgba(0, 0, 0, 0.2)' 
              : '0 8px 32px rgba(0, 0, 0, 0.2)',
            animation: isListening ? 'pulse 1.5s infinite' : 'none',
            color: 'white',
            transform: isListening ? 'scale(1.05)' : 'scale(1)',
            transition: 'all 0.3s ease'
          }}
          title={isListening ? 'Stop Voice Commands' : 'Start Voice Commands'}
        >
          {isListening ? <MicOff size={26} /> : <Mic size={26} />}
        </button>
      </div>
    </div>
  );
};

export default VoiceControl;
