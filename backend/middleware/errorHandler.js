/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = {
    message: 'Internal server error',
    code: 'INTERNAL_ERROR',
    status: 500
  };

  // Google Cloud API errors
  if (err.code && err.code.startsWith('GOOGLE_')) {
    error = {
      message: 'Google Cloud service error',
      code: err.code,
      status: 502
    };
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    error = {
      message: 'Validation error',
      code: 'VALIDATION_ERROR',
      status: 400,
      details: err.details
    };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Invalid token',
      code: 'INVALID_TOKEN',
      status: 401
    };
  }

  // File upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    error = {
      message: 'File too large',
      code: 'FILE_TOO_LARGE',
      status: 413
    };
  }

  // Document processing errors
  if (err.code === 'DOCUMENT_PROCESSING_ERROR') {
    error = {
      message: 'Failed to process document',
      code: 'DOCUMENT_PROCESSING_ERROR',
      status: 422
    };
  }

  res.status(error.status).json({
    error: error.message,
    code: error.code,
    ...(error.details && { details: error.details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * Async error wrapper
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  asyncHandler
};
