// utils/errorHandler.js
import logger from './logger.js';

/**
 * Global error handler middleware
 */
export default function errorHandler(err, req, res, next) {
  logger.error(err.stack || err.message);
  res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
}