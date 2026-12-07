import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || null;

  // Mongoose duplicate key error (e.g., unique email)
  if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_RESOURCE';
    const fields = Object.keys(err.keyPattern || {});
    message = fields.length
      ? `${fields.join(', ')} already exists`
      : 'Resource already exists';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Database validation failed';
    details = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid identifier format for ${err.path}`;
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    code = err.code || 'FILE_UPLOAD_ERROR';
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5 MB size limit'
        : err.message;
  }

  if (statusCode >= 500) {
    logger.error(message, {
      path: req.originalUrl,
      method: req.method,
      stack: env.IS_PROD ? undefined : err.stack,
    });
  }

  res.status(statusCode).json({
    success: false,
    code,
    message: statusCode >= 500 && env.IS_PROD ? 'Internal server error' : message,
    ...(details ? { details } : {}),
  });
}
