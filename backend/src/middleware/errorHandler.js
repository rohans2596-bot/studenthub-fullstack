/**
 * Custom operational error with HTTP status code and optional field/validation metadata.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Object.assign(this, extra);
  }
}

function errorHandler(err, req, res, next) {
  // Log diagnostic details server-side without exposing secrets to clients
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, {
    message: err.message,
    code: err.code,
    statusCode: err.statusCode,
  });

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload in request body',
    });
  }

  // MySQL connectivity / configuration errors
  if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    return res.status(503).json({
      success: false,
      message: 'Database service is currently unavailable. Please verify MySQL is running and configured.',
    });
  }

  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(503).json({
      success: false,
      message: 'Database authentication failed. Check backend environment configuration.',
    });
  }

  if (err.code === 'ER_BAD_DB_ERROR') {
    return res.status(503).json({
      success: false,
      message: 'Target database does not exist. Run backend/database/schema.sql to initialize studenthub_db.',
    });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A student with this Student ID or Email already exists.',
    });
  }

  const statusCode = err.statusCode || 500;
  const response = {
    success: false,
    message: statusCode >= 500 && !err.isOperational
      ? 'An unexpected server error occurred. Please try again later.'
      : err.message,
  };

  if (err.field) {
    response.field = err.field;
  }

  if (err.errors) {
    response.errors = err.errors;
  }

  return res.status(statusCode).json(response);
}

module.exports = {
  AppError,
  errorHandler,
};
