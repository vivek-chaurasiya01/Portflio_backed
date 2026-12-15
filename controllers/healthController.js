const { getDbStatus } = require('../config/db');

/**
 * Return server and database health metadata.
 */
const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Portfolio backend server is running',
    dbStatus: getDbStatus(),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};

module.exports = { getHealth };
