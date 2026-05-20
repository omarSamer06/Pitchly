// Centralized errors so clients always get the standard { success, message, data } shape
export const errorHandler = (err, req, res, _next) => {
  const isDev = process.env.NODE_ENV === 'development';

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('. ') || 'Validation failed',
      data: { fields: messages },
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
      data: null,
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      data: null,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID',
      data: null,
    });
  }

  if (isDev) {
    console.error(err);
  }

  const status = err.statusCode || err.status || 500;

  return res.status(status).json({
    success: false,
    message: isDev ? err.message || 'Internal server error' : 'Internal server error',
    data: isDev ? { stack: err.stack } : null,
  });
};
