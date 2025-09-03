const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error to console
  console.error('Error:', err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'File too large';
    error = { message, statusCode: 400 };
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = 'Unexpected file field';
    error = { message, statusCode: 400 };
  }

  // Stripe errors
  if (err.type === 'StripeCardError') {
    const message = err.message || 'Payment failed';
    error = { message, statusCode: 402 };
  }

  if (err.type === 'StripeInvalidRequestError') {
    const message = 'Invalid payment request';
    error = { message, statusCode: 400 };
  }

  // Rate limiting error
  if (err.status === 429) {
    const message = 'Too many requests, please try again later';
    error = { message, statusCode: 429 };
  }

  // MongoDB connection errors
  if (err.name === 'MongoNetworkError') {
    const message = 'Database connection error';
    error = { message, statusCode: 503 };
  }

  if (err.name === 'MongoTimeoutError') {
    const message = 'Database timeout error';
    error = { message, statusCode: 503 };
  }

  // CORS errors
  if (err.message && err.message.includes('CORS')) {
    const message = 'Cross-origin request blocked';
    error = { message, statusCode: 403 };
  }

  // File system errors
  if (err.code === 'ENOENT') {
    const message = 'File not found';
    error = { message, statusCode: 404 };
  }

  if (err.code === 'EACCES') {
    const message = 'File access denied';
    error = { message, statusCode: 403 };
  }

  // Email sending errors
  if (err.code === 'ECONNREFUSED' && err.syscall === 'connect') {
    const message = 'Email service unavailable';
    error = { message, statusCode: 503 };
  }

  // Twilio errors
  if (err.code && err.code.toString().startsWith('21')) { // Twilio error codes start with 21
    const message = 'SMS service error';
    error = { message, statusCode: 503 };
  }

  // Default error response
  const statusCode = error.statusCode || err.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  // Don't leak error details in production
  const response = {
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      error: err
    })
  };

  // Log detailed error in production for monitoring
  if (process.env.NODE_ENV === 'production') {
    console.error('Production Error Details:', {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
      timestamp: new Date().toISOString()
    });
  }

  res.status(statusCode).json(response);
};

// Async error handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Custom error class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Not found handler
const notFound = (req, res, next) => {
  const message = `Route ${req.originalUrl} not found`;
  const error = new AppError(message, 404);
  next(error);
};

// Validation error handler
const handleValidationError = (errors) => {
  const formattedErrors = {};
  
  if (Array.isArray(errors)) {
    errors.forEach(error => {
      if (error.path) {
        formattedErrors[error.path] = error.message;
      }
    });
  } else if (typeof errors === 'object') {
    Object.keys(errors).forEach(key => {
      formattedErrors[key] = errors[key].message || errors[key];
    });
  }

  return formattedErrors;
};

// Database error handler
const handleDatabaseError = (error) => {
  let message = 'Database operation failed';
  let statusCode = 500;

  if (error.name === 'ValidationError') {
    message = 'Validation failed';
    statusCode = 400;
  } else if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    message = `${field} already exists`;
    statusCode = 409;
  } else if (error.name === 'CastError') {
    message = 'Invalid ID format';
    statusCode = 400;
  }

  return { message, statusCode };
};

// File upload error handler
const handleFileUploadError = (error) => {
  let message = 'File upload failed';
  let statusCode = 400;

  if (error.code === 'LIMIT_FILE_SIZE') {
    message = 'File size too large';
  } else if (error.code === 'LIMIT_FILE_COUNT') {
    message = 'Too many files';
  } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    message = 'Unexpected file field';
  } else if (error.code === 'LIMIT_PART_COUNT') {
    message = 'Too many parts in request';
  } else if (error.code === 'LIMIT_FIELD_KEY') {
    message = 'Field name too long';
  } else if (error.code === 'LIMIT_FIELD_VALUE') {
    message = 'Field value too long';
  } else if (error.code === 'LIMIT_FIELD_COUNT') {
    message = 'Too many fields';
  }

  return { message, statusCode };
};

// Rate limit error handler
const handleRateLimitError = (error) => {
  return {
    message: 'Too many requests, please try again later',
    statusCode: 429,
    retryAfter: error.msBeforeNext
  };
};

// JWT error handler
const handleJWTError = (error) => {
  let message = 'Authentication failed';
  let statusCode = 401;

  if (error.name === 'TokenExpiredError') {
    message = 'Token has expired';
  } else if (error.name === 'JsonWebTokenError') {
    message = 'Invalid token';
  } else if (error.name === 'NotBeforeError') {
    message = 'Token not active yet';
  }

  return { message, statusCode };
};

module.exports = {
  errorHandler,
  asyncHandler,
  AppError,
  notFound,
  handleValidationError,
  handleDatabaseError,
  handleFileUploadError,
  handleRateLimitError,
  handleJWTError
};

