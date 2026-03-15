import React, { useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Users, Star, CheckCircle, Crown, Zap } from 'lucide-react';

const MembershipPlans: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [selectedPlan, setSelectedPlan] = useState('basic');

  const plans = [
    {
      id: 'basic',
      name: 'Basic',
      price: 0,
      icon: Users,
      color: 'var(--text-secondary)',
      features: [
        'Basic ride requests',
        'Standard support',
        'Basic analytics',
        'Standard commission (20%)'
      ],
      commission: '20%',
      description: 'Perfect for new drivers getting started'
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 299,
      icon: Star,
      color: 'var(--primary-color)',
      features: [
        'Priority ride requests',
        'Premium support',
        'Advanced analytics',
        'Lower commission (15%)',
        'Bonus incentives',
        'Priority customer support'
      ],
      commission: '15%',
      description: 'Best for active drivers looking to maximize earnings',
      popular: true
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 599,
      icon: Crown,
      color: 'var(--warning-color)',
      features: [
        'Highest priority requests',
        '24/7 dedicated support',
        'Full analytics dashboard',
        'Lowest commission (10%)',
        'Maximum bonus incentives',
        'Exclusive driver events',
        'Personal account manager'
      ],
      commission: '10%',
      description: 'For top-performing drivers who want the best'
    }
  ];

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
    triggerHaptic('medium');
    const plan = plans.find(p => p.id === planId);
    if (settings.voiceCommands && plan) {
      speak(`Selected ${plan.name} plan for ₹${plan.price} per month`);
    }
  };

  const handleUpgrade = (planId: string) => {
    triggerHaptic('heavy');
    const plan = plans.find(p => p.id === planId);
    if (settings.voiceCommands && plan) {
      speak(`Upgrading to ${plan.name} plan`);
    }
    console.log('Upgrading to plan:', planId);
  };

  return (
    <div className="membership-plans">
      <div className="plans-header mb-4">
        <h2>Membership Plans</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Choose the plan that best fits your driving needs and maximize your earnings
        </p>
      </div>

      {/* Current Plan Status */}
      <div className="current-plan card mb-4">
        <h3 style={{ marginBottom: '1rem' }}>Current Plan</h3>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '1rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)'
        }}>
          <div style={{
            background: 'var(--primary-color)',
            color: 'white',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Star size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: '0 0 0.25rem 0' }}>Premium Plan</h4>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Active since January 2024 • Next billing: ₹299 on Feb 1, 2024
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--success-color)' }}>
              15% Commission
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              vs 20% Basic
            </div>
          </div>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="plans-grid grid grid-3 mb-4">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isSelected = selectedPlan === plan.id;
          const isCurrentPlan = plan.id === 'premium'; // Mock current plan
          
          return (
            <div
              key={plan.id}
              className={`plan-card card ${isSelected ? 'selected' : ''} ${plan.popular ? 'popular' : ''}`}
              style={{
                position: 'relative',
                border: isSelected ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                background: isSelected ? 'var(--bg-secondary)' : 'var(--bg-color)',
                cursor: 'pointer',
                transition: 'var(--transition)',
                transform: isSelected ? 'scale(1.02)' : 'scale(1)'
              }}
              onClick={() => handlePlanSelect(plan.id)}
            >
              {plan.popular && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--primary-color)',
                  color: 'white',
                  padding: '0.25rem 1rem',
                  borderRadius: 'var(--border-radius)',
                  fontSize: '0.8rem',
                  fontWeight: '600'
                }}>
                  Most Popular
                </div>
              )}

              <div className="plan-header" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div style={{
                  background: plan.color,
                  color: 'white',
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem'
                }}>
                  <Icon size={28} />
                </div>
                
                <h3 style={{ margin: '0 0 0.5rem 0' }}>{plan.name}</h3>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '2rem', fontWeight: '600', color: 'var(--text-color)' }}>
                    ₹{plan.price}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>/month</span>
                </div>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {plan.description}
                </p>
              </div>

              <div className="plan-features" style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>Features:</h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {plan.features.map((feature, index) => (
                    <li key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.5rem',
                      fontSize: '0.9rem'
                    }}>
                      <CheckCircle size={16} style={{ color: 'var(--success-color)', flexShrink: 0 }} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="plan-commission" style={{
                textAlign: 'center',
                padding: '1rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '1rem'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--success-color)' }}>
                  {plan.commission} Commission
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Lower commission = Higher earnings
                </div>
              </div>

              <button
                className={`btn ${isCurrentPlan ? 'btn-secondary' : 'btn'}`}
                style={{ width: '100%' }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isCurrentPlan) {
                    handleUpgrade(plan.id);
                  }
                }}
                disabled={isCurrentPlan}
              >
                {isCurrentPlan ? 'Current Plan' : `Upgrade to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Benefits Comparison */}
      <div className="benefits-comparison card">
        <h3 style={{ marginBottom: '1rem' }}>Why Upgrade?</h3>
        <div className="benefits-grid grid grid-2">
          <div className="benefit-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)',
            marginBottom: '1rem'
          }}>
            <Zap size={24} style={{ color: 'var(--warning-color)' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0' }}>Priority Requests</h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Get ride requests before other drivers
              </p>
            </div>
          </div>

          <div className="benefit-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)',
            marginBottom: '1rem'
          }}>
            <Star size={24} style={{ color: 'var(--primary-color)' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0' }}>Lower Commission</h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Keep more of your earnings with reduced commission
              </p>
            </div>
          </div>

          <div className="benefit-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)',
            marginBottom: '1rem'
          }}>
            <Users size={24} style={{ color: 'var(--success-color)' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0' }}>Premium Support</h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Get priority customer support and faster resolution
              </p>
            </div>
          </div>

          <div className="benefit-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius)',
            marginBottom: '1rem'
          }}>
            <Crown size={24} style={{ color: 'var(--warning-color)' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0' }}>Exclusive Benefits</h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Access to exclusive events and bonus programs
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MembershipPlans;
