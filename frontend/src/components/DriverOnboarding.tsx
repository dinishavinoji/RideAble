import React, { useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Car, FileText, Upload, CheckCircle } from 'lucide-react';

const DriverOnboarding: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    licenseNumber: '',
    licenseExpiry: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    vehicleColor: '',
    plateNumber: '',
    vehicleType: 'sedan'
  });

  const steps = [
    { id: 1, title: 'Personal Information', icon: FileText },
    { id: 2, title: 'License Details', icon: FileText },
    { id: 3, title: 'Vehicle Information', icon: Car },
    { id: 4, title: 'Document Upload', icon: Upload },
    { id: 5, title: 'Verification', icon: CheckCircle }
  ];

  const vehicleTypes = [
    { id: 'sedan', name: 'Sedan', description: '4-door car' },
    { id: 'suv', name: 'SUV', description: 'Sports Utility Vehicle' },
    { id: 'hatchback', name: 'Hatchback', description: 'Small car' },
    { id: 'bike', name: 'Bike', description: 'Two-wheeler' },
    { id: 'wheelchair_accessible', name: 'Wheelchair Accessible', description: 'Accessible vehicle' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    triggerHaptic('light');
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      triggerHaptic('medium');
      if (settings.voiceCommands) {
        speak(`Moving to step ${currentStep + 1}`);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      triggerHaptic('medium');
      if (settings.voiceCommands) {
        speak(`Moving to step ${currentStep - 1}`);
      }
    }
  };

  const handleSubmit = () => {
    triggerHaptic('heavy');
    if (settings.voiceCommands) {
      speak('Driver registration submitted successfully. Your application is under review.');
    }
    console.log('Driver registration:', formData);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="step-content">
            <h3 style={{ marginBottom: '1rem' }}>Personal Information</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Please provide your basic information to get started.
            </p>
            <div className="form-grid grid grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="input-label">Full Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Enter your full name"
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
              <div className="form-group">
                <label className="input-label">Phone Number</label>
                <input
                  type="tel"
                  className="input"
                  placeholder="Enter your phone number"
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <h3 style={{ marginBottom: '1rem' }}>License Details</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Please provide your driving license information.
            </p>
            <div className="form-grid grid grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="input-label">License Number</label>
                <input
                  type="text"
                  name="licenseNumber"
                  className="input"
                  placeholder="Enter license number"
                  value={formData.licenseNumber}
                  onChange={handleInputChange}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
              <div className="form-group">
                <label className="input-label">License Expiry Date</label>
                <input
                  type="date"
                  name="licenseExpiry"
                  className="input"
                  value={formData.licenseExpiry}
                  onChange={handleInputChange}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="step-content">
            <h3 style={{ marginBottom: '1rem' }}>Vehicle Information</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Please provide details about your vehicle.
            </p>
            <div className="form-grid grid grid-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="input-label">Vehicle Make</label>
                <input
                  type="text"
                  name="vehicleMake"
                  className="input"
                  placeholder="e.g., Toyota, Maruti"
                  value={formData.vehicleMake}
                  onChange={handleInputChange}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
              <div className="form-group">
                <label className="input-label">Vehicle Model</label>
                <input
                  type="text"
                  name="vehicleModel"
                  className="input"
                  placeholder="e.g., Innova, Swift"
                  value={formData.vehicleModel}
                  onChange={handleInputChange}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
              <div className="form-group">
                <label className="input-label">Vehicle Year</label>
                <input
                  type="number"
                  name="vehicleYear"
                  className="input"
                  placeholder="e.g., 2020"
                  value={formData.vehicleYear}
                  onChange={handleInputChange}
                  min="2000"
                  max={new Date().getFullYear()}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
              <div className="form-group">
                <label className="input-label">Vehicle Color</label>
                <input
                  type="text"
                  name="vehicleColor"
                  className="input"
                  placeholder="e.g., White, Black"
                  value={formData.vehicleColor}
                  onChange={handleInputChange}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
              <div className="form-group">
                <label className="input-label">Plate Number</label>
                <input
                  type="text"
                  name="plateNumber"
                  className="input"
                  placeholder="e.g., KA-01-AB-1234"
                  value={formData.plateNumber}
                  onChange={handleInputChange}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                />
              </div>
              <div className="form-group">
                <label className="input-label">Vehicle Type</label>
                <select
                  name="vehicleType"
                  className="input"
                  value={formData.vehicleType}
                  onChange={handleInputChange}
                  style={{ fontSize: settings.largeText ? '1.1em' : '1em' }}
                >
                  {vehicleTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name} - {type.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="step-content">
            <h3 style={{ marginBottom: '1rem' }}>Document Upload</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Please upload the required documents for verification.
            </p>
            <div className="upload-sections">
              {[
                { title: 'Driving License', description: 'Upload front and back of your driving license' },
                { title: 'Vehicle Registration', description: 'Upload your vehicle registration certificate' },
                { title: 'Insurance Certificate', description: 'Upload your vehicle insurance certificate' },
                { title: 'Background Check', description: 'Upload your background verification document' }
              ].map((doc, index) => (
                <div key={index} className="upload-section" style={{
                  padding: '1rem',
                  border: '2px dashed var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  marginBottom: '1rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}>
                  <Upload size={32} style={{ color: 'var(--text-secondary)', margin: '0 auto 0.5rem' }} />
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{doc.title}</h4>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {doc.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="step-content">
            <h3 style={{ marginBottom: '1rem' }}>Verification</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Review your information and submit for verification.
            </p>
            <div className="review-section">
              <div className="review-item" style={{
                padding: '1rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '1rem'
              }}>
                <h4 style={{ margin: '0 0 0.5rem 0' }}>License Information</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  License: {formData.licenseNumber} | Expires: {formData.licenseExpiry}
                </p>
              </div>
              <div className="review-item" style={{
                padding: '1rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '1rem'
              }}>
                <h4 style={{ margin: '0 0 0.5rem 0' }}>Vehicle Information</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  {formData.vehicleYear} {formData.vehicleMake} {formData.vehicleModel} ({formData.vehicleColor})
                </p>
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-secondary)' }}>
                  Plate: {formData.plateNumber} | Type: {formData.vehicleType}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="driver-onboarding">
      <div className="onboarding-header mb-4">
        <h2>Driver Onboarding</h2>
        <p>Complete your driver registration to start earning</p>
      </div>

      {/* Progress Steps */}
      <div className="progress-steps mb-4">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            
            return (
              <div key={step.id} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: isCompleted ? 'var(--success-color)' : isActive ? 'var(--primary-color)' : 'var(--border-color)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.5rem',
                    transition: 'var(--transition)'
                  }}>
                    {isCompleted ? <CheckCircle size={20} /> : <Icon size={20} />}
                  </div>
                  <span style={{
                    fontSize: '0.8rem',
                    color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                    textAlign: 'center',
                    fontWeight: isActive ? '600' : '400'
                  }}>
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div style={{
                    width: '100%',
                    height: '2px',
                    background: isCompleted ? 'var(--success-color)' : 'var(--border-color)',
                    margin: '0 1rem',
                    transition: 'var(--transition)'
                  }}></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="step-container card">
        {renderStepContent()}
      </div>

      {/* Navigation Buttons */}
      <div className="step-navigation" style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: '2rem'
      }}>
        <button
          className="btn btn-secondary"
          onClick={handlePrevious}
          disabled={currentStep === 1}
          style={{ padding: '1rem 2rem' }}
        >
          Previous
        </button>
        
        {currentStep < steps.length ? (
          <button
            className="btn"
            onClick={handleNext}
            style={{ padding: '1rem 2rem' }}
          >
            Next
          </button>
        ) : (
          <button
            className="btn btn-success"
            onClick={handleSubmit}
            style={{ padding: '1rem 2rem' }}
          >
            Submit Application
          </button>
        )}
      </div>
    </div>
  );
};

export default DriverOnboarding;
