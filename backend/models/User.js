const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.name = data.name;
    this.email = data.email;
    this.phone = data.phone;
    this.password = data.password;
    this.role = data.role || 'user'; // user, driver, admin
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.preferences = {
      accessibility: {
        largeText: false,
        highContrast: false,
        hapticFeedback: false,
        voiceCommands: false,
        wheelchairAccessible: false
      },
      language: 'en',
      notifications: true,
      womenOnlyRides: false
    };
    this.wallet = {
      balance: 0,
      transactions: []
    };
    this.emergencyContacts = [];
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  async hashPassword() {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 12);
    }
  }

  async comparePassword(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  }

  toJSON() {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }
}

module.exports = User;
