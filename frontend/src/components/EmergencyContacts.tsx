import React, { useState } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { Heart, Plus, Phone, Trash2, Edit } from 'lucide-react';

const EmergencyContacts: React.FC = () => {
  const { settings, triggerHaptic, speak } = useAccessibility();
  const [contacts, setContacts] = useState([
    {
      id: '1',
      name: 'Mom',
      phone: '+91 98765 43210',
      relationship: 'Family',
      addedAt: '2024-01-01T00:00:00Z'
    },
    {
      id: '2',
      name: 'Dad',
      phone: '+91 98765 43211',
      relationship: 'Family',
      addedAt: '2024-01-01T00:00:00Z'
    }
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: ''
  });

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone || !newContact.relationship) {
      triggerHaptic('heavy');
      alert('Please fill in all fields');
      return;
    }

    const contact = {
      id: Date.now().toString(),
      ...newContact,
      addedAt: new Date().toISOString()
    };

    setContacts([...contacts, contact]);
    setNewContact({ name: '', phone: '', relationship: '' });
    setShowAddForm(false);
    triggerHaptic('medium');
    
    if (settings.voiceCommands) {
      speak(`Emergency contact ${newContact.name} added successfully`);
    }
  };

  const handleDeleteContact = (id: string) => {
    setContacts(contacts.filter(contact => contact.id !== id));
    triggerHaptic('medium');
    
    if (settings.voiceCommands) {
      speak('Emergency contact deleted');
    }
  };

  const handleCallContact = (contact: any) => {
    triggerHaptic('heavy');
    if (settings.voiceCommands) {
      speak(`Calling ${contact.name} at ${contact.phone}`);
    }
    // In a real app, this would initiate a phone call
    console.log('Calling:', contact);
  };

  return (
    <div className="emergency-contacts">
      <div className="contacts-header mb-4">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Heart size={24} />
          Emergency Contacts
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Manage your emergency contacts for quick access during emergencies
        </p>
      </div>

      {/* Add Contact Button */}
      <div className="add-contact-section mb-4">
        <button
          className="btn"
          onClick={() => {
            setShowAddForm(!showAddForm);
            triggerHaptic('light');
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Plus size={18} />
          Add Emergency Contact
        </button>
      </div>

      {/* Add Contact Form */}
      {showAddForm && (
        <div className="add-contact-form card mb-4">
          <h3 style={{ marginBottom: '1rem' }}>Add New Emergency Contact</h3>
          <div className="form-grid grid grid-3" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="input-label">Name</label>
              <input
                type="text"
                className="input"
                placeholder="Enter contact name"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="input-label">Phone Number</label>
              <input
                type="tel"
                className="input"
                placeholder="Enter phone number"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="input-label">Relationship</label>
              <select
                className="input"
                value={newContact.relationship}
                onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
              >
                <option value="">Select relationship</option>
                <option value="Family">Family</option>
                <option value="Friend">Friend</option>
                <option value="Colleague">Colleague</option>
                <option value="Neighbor">Neighbor</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn" onClick={handleAddContact}>
              Add Contact
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => {
                setShowAddForm(false);
                setNewContact({ name: '', phone: '', relationship: '' });
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Contacts List */}
      <div className="contacts-list">
        {contacts.length === 0 ? (
          <div className="card text-center">
            <Heart size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem' }} />
            <h3>No Emergency Contacts</h3>
            <p>Add emergency contacts to ensure help is available when you need it.</p>
          </div>
        ) : (
          <div className="contacts-grid grid grid-2">
            {contacts.map((contact) => (
              <div key={contact.id} className="contact-card card">
                <div className="contact-header" style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1rem'
                }}>
                  <div className="contact-info">
                    <h3 style={{ margin: '0 0 0.25rem 0' }}>{contact.name}</h3>
                    <p style={{ margin: '0 0 0.25rem 0', color: 'var(--text-secondary)' }}>
                      {contact.relationship}
                    </p>
                    <p style={{ margin: 0, color: 'var(--primary-color)', fontWeight: '600' }}>
                      {contact.phone}
                    </p>
                  </div>
                  <div className="contact-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem' }}
                      onClick={() => handleDeleteContact(contact.id)}
                      title="Delete contact"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="contact-actions" style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    className="btn"
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    onClick={() => handleCallContact(contact)}
                  >
                    <Phone size={16} />
                    Call Now
                  </button>
                  <button
                    className="btn btn-secondary"
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    onClick={() => triggerHaptic('light')}
                  >
                    <Edit size={16} />
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Emergency Instructions */}
      <div className="emergency-instructions card mt-4">
        <h3 style={{ marginBottom: '1rem', color: 'var(--error-color)' }}>
          Emergency Instructions
        </h3>
        <div className="instructions-list" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
            <li>Emergency contacts will be automatically notified when you trigger SOS</li>
            <li>Your location will be shared with emergency contacts</li>
            <li>Keep at least 2-3 emergency contacts updated</li>
            <li>Test your emergency contacts regularly</li>
            <li>Make sure your contacts know they are your emergency contacts</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EmergencyContacts;
