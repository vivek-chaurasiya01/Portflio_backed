const dns = require('dns');
const mongoose = require('mongoose');

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connect to MongoDB using process.env.MONGO_URI.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn('[DB] MONGO_URI not set in .env — running without database connection.');
    return false;
  }

  // Ensure SRV records resolve reliably on Windows networks blocking local SRV DNS queries
  if (mongoUri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (err) {
    console.error(`[DB] MongoDB connection failed: ${err.message}`);
    return false;
  }
}

function getDbStatus() {
  return READY_STATES[mongoose.connection.readyState] || 'unknown';
}

module.exports = { connectDB, getDbStatus };
