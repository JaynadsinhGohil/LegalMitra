const errorMiddleware = (err, req, res, next) => {
  // Handle Mongoose CastError (e.g. invalid ObjectId string)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID format',
      code: 'INVALID_RESOURCE_ID'
    });
  }

  // Handle Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errorMessages = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({
      success: false,
      message: errorMessages,
      code: 'VALIDATION_ERROR'
    });
  }

  // Handle JWT expired error if bubble up
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Authorization token has expired. Please log in again.',
      code: 'TOKEN_EXPIRED'
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid authorization token. Access denied.',
      code: 'INVALID_TOKEN'
    });
  }

  // Log error message only (avoid logging document/file bodies)
  if (process.env.NODE_ENV === 'production') {
    console.error('Unhandled server error:', err.message);
  } else {
    console.error('Unhandled server error:', err.stack || err.message);
  }
  
  const statusCode = (res.statusCode && res.statusCode !== 200) ? res.statusCode : 500;
  const isProd = process.env.NODE_ENV === 'production';
  res.status(statusCode).json({
    success: false,
    message: isProd && statusCode === 500 ? 'An unexpected internal error occurred' : (err.message || 'Internal Server Error'),
    code: err.code || 'INTERNAL_SERVER_ERROR'
  });
};

module.exports = errorMiddleware;
