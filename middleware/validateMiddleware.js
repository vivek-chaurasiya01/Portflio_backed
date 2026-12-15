const mongoose = require('mongoose');

/**
 * Ensure required string fields exist and are non-empty in req.body.
 */
const requireFields = (fields) => (req, res, next) => {
  const body = req.body || {};
  const missing = fields.filter((field) => {
    const value = body[field];
    return typeof value !== 'string' || value.trim().length === 0;
  });

  if (missing.length > 0) {
    res.status(400);
    return next(new Error(`Missing required field(s): ${missing.join(', ')}`));
  }

  return next();
};

/**
 * Guard DB-backed endpoints when MongoDB is not connected.
 */
const requireDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503);
    return next(new Error('Database is not connected. Set MONGO_URI in .env and ensure MongoDB is running.'));
  }

  return next();
};

module.exports = { requireFields, requireDbConnection };
