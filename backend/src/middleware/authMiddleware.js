const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.header('Authorization');
  
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'No authorization token provided. Access denied.',
      code: 'NO_TOKEN'
    });
  }

  try {
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Malformed authorization token. Access denied.',
        code: 'MALFORMED_TOKEN'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretlegalmitrakey');
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Authorization token has expired. Please log in again.',
        code: 'TOKEN_EXPIRED'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authorization token.',
      code: 'INVALID_TOKEN'
    });
  }
};

module.exports = authMiddleware;
