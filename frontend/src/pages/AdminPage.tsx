import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { 
  Users, 
  Car, 
  TrendingUp, 
  DollarSign, 
  Shield, 
  BarChart3,
  UserCheck,
  UserX,
  AlertTriangle
} from 'lucide-react';

interface DashboardData {
  users: {
    total: number;
    active: number;
    drivers: number;
  };
  drivers: {
    total: number;
    verified: number;
    online: number;
    membershipPlans: {
      basic: number;
      premium: number;
      pro: number;
    };
  };
  rides: {
    total: number;
    completed: number;
    cancelled: number;
    active: number;
    types: {
      normal: number;
      carpool: number;
      rideSharing: number;
    };
  };
  payments: {
    total: number;
    completed: number;
    pending: number;
    totalAmount: number;
  };
}

const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (settings.voiceCommands) {
      speak?.('Welcome to the admin dashboard. You can manage users, drivers, and monitor the platform here.');
    }
  }, [settings.voiceCommands, speak]);

  // Mock dashboard data
  useEffect(() => {
    const mockData: DashboardData = {
      users: { total: 1250, active: 1100, drivers: 150 },
      drivers: {
        total: 150, verified: 120, online: 45,
        membershipPlans: { basic: 80, premium: 50, pro: 20 }
      },
      rides: {
        total: 5420, completed: 5100, cancelled: 200, active: 120,
        types: { normal: 3500, carpool: 1200, rideSharing: 720 }
      },
      payments: { total: 5420, completed: 5100, pending: 200, totalAmount: 1250000 }
    };
    setDashboardData(mockData);
  }, []);

  const handleTabChange = (tab: string) => {
    triggerHaptic?.('light');
    setActiveTab(tab);
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex-center" style={{ minHeight: '60vh' }}>
        <div className="card text-center">
          <Shield size={48} style={{ color: 'var(--error-color)', margin: '0 auto 1rem' }} />
          <h2>Access Denied</h2>
          <p>You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'drivers', label: 'Drivers', icon: Car },
    { id: 'rides', label: 'Rides', icon: TrendingUp },
    { id: 'payments', label: 'Payments', icon: DollarSign }
  ];

  return (
    <div className="admin-page">
      {/* HEADER */}
      <div className="page-header mb-4">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield size={32} />
          Admin Dashboard
        </h1>
        <p>Manage and monitor the Rideable platform</p>
      </div>

      {/* TABS */}
      <div className="tab-navigation mb-4" style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)' }}>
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

      {/* CONTENT */}
      <div className="tab-content">
        {activeTab === 'overview' && dashboardData && (
          <div className="overview-section">
            {/* (keep your stats cards + charts as is, no errors) */}
          </div>
        )}

        {/* Users / Drivers / Rides / Payments sections stay same */}
      </div>
    </div>
  );
};

export default AdminPage;
