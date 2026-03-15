import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import { VoiceProvider } from './contexts/VoiceContext';
import { AccessibilityEnhancedProvider } from './contexts/AccessibilityEnhancedContext';
import './App.css';

// Import pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserPage from './pages/UserPage';
import DriverPage from './pages/DriverPage';
import AdminPage from './pages/AdminPage';
import AccessibilityPage from './pages/AccessibilityPage';
import AccessibilityBookingPage from './pages/AccessibilityBookingPage';

// Import components
import Navbar from './components/Navbar';

const App: React.FC = () => {
  return (
    <Router>
      <ThemeProvider>
        <AccessibilityProvider>
          <VoiceProvider>
            <AccessibilityEnhancedProvider>
              <AuthProvider>
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <Routes>
                      <Route path="/" element={<Navigate to="/login" replace />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/user" element={<UserPage />} />
                      <Route path="/driver" element={<DriverPage />} />
                      <Route path="/admin" element={<AdminPage />} />
                      <Route path="/accessibility" element={<AccessibilityPage />} />
                      <Route path="/accessibility-booking" element={<AccessibilityBookingPage onBack={() => window.history.back()} />} />
                    </Routes>
                  </main>
                </div>
              </AuthProvider>
            </AccessibilityEnhancedProvider>
          </VoiceProvider>
        </AccessibilityProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;