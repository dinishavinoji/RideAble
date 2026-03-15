const jwt = require('jsonwebtoken');
const dataStorage = require('../utils/dataStorage');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const user = dataStorage.findById('users.json', req.user.id);
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    }

    next();
  };
};

const isDriver = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const driver = dataStorage.findByField('drivers.json', 'userId', req.user.id);
  if (!driver) {
    return res.status(403).json({ success: false, message: 'Driver profile required' });
  }

  req.driver = driver;
  next();
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  isDriver
};
