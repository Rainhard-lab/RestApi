const { error } = require('../utils/response');

// Centralized error handler to keep API responses consistent.
// Handles Prisma errors, JWT errors, and generic server errors.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const env = process.env.NODE_ENV || 'development';
  let status = err.status || 500;
  let message = err.message || 'Internal Server Error';
  let errors;

  if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Token expired';
  }

  if (err.code === 'P2002') {
    status = 409;
    message = 'Resource already exists';
  }

  if (err.code === 'P2025') {
    status = 404;
    message = 'Resource not found';
  }

  if (err.isJoi) {
    status = 400;
    message = 'Validation error';
    errors = err.details?.map((d) => d.message);
  }

  const payload = {
    status,
    message,
    ...(env === 'development' && err.stack ? { errors: [err.stack] } : errors ? { errors } : {}),
  };

  return error(res, payload);
};

module.exports = errorHandler;
