const errorMiddleware = (err, req, res, next) => {
  // Handle Mongoose CastError (e.g. invalid ObjectId string)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid document ID'
    });
  }

  console.error('Unhandled error:', err.message);
  
  const statusCode = (res.statusCode && res.statusCode !== 200) ? res.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
};

module.exports = errorMiddleware;
