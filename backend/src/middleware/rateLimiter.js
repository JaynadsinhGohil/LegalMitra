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

const isDevOrTest = process.env.NODE_ENV !== 'production';

// General rate limiter for standard API routes (1000 requests per 15 minutes in production; bypassed for local dev & status polling)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isDevOrTest || req.path.endsWith('/status'),
  handler: rateLimitHandler('Too many requests from this IP, please try again after 15 minutes.')
});

// Stricter limiter for authentication endpoints to prevent brute-force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevOrTest ? 100 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many authentication attempts. Please try again after 15 minutes.')
});

// Stricter limiter for file upload intake
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevOrTest ? 100 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Upload rate limit reached. Please wait a few minutes before uploading more documents.')
});

module.exports = {
  generalLimiter,
  authLimiter,
  uploadLimiter
};
