const rateLimit = require('express-rate-limit');

/**
 * Standard error response formatter for rate limit breaches
 */
const rateLimitHandler = (message) => (req, res) => {
  res.status(429).json({
    success: false,
    message,
    code: 'RATE_LIMIT_EXCEEDED'
  });
};

// General rate limiter for standard API routes (100 requests per 15 minutes)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many requests from this IP, please try again after 15 minutes.')
});

// Stricter limiter for authentication endpoints to prevent brute-force (10 attempts per 15 minutes)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many authentication attempts. Please try again after 15 minutes.')
});

// Stricter limiter for file upload intake (15 file uploads per 15 minutes)
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Upload rate limit reached. Please wait a few minutes before uploading more documents.')
});

module.exports = {
  generalLimiter,
  authLimiter,
  uploadLimiter
};
