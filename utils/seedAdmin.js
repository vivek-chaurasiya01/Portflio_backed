const path = require('path');
const Admin = require('../models/Admin');
const { connectDB } = require('../config/db');

/**
 * Ensure the default Admin account from .env exists in MongoDB.
 */
async function ensureDefaultAdmin() {
  const name = process.env.ADMIN_NAME || 'Vivek Chaurasiya';
  const email = (process.env.ADMIN_EMAIL || 'vivekchaurasiya.dev@gmail.com').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const phone = process.env.ADMIN_PHONE || '+91 7068767516';

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`[ADMIN] Admin account already exists: ${existing.email}`);
    return existing;
  }

  const admin = await Admin.create({
    name,
    email,
    password,
    role: 'Super Admin',
    phone,
    bio: 'MERN Stack & Flutter Developer',
  });

  console.log(`[ADMIN] Default admin created: ${admin.email}`);
  return admin;
}

if (require.main === module) {
  require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
  const mongoose = require('mongoose');

  (async () => {
    const connected = await connectDB();
    if (!connected) process.exit(1);
    await ensureDefaultAdmin();
    await mongoose.disconnect();
    process.exit(0);
  })();
}

module.exports = { ensureDefaultAdmin };
