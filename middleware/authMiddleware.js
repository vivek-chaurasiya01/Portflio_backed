const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const JWT_SECRET = () => process.env.JWT_SECRET || 'vivek_portfolio_jwt_secret_key';

/**
 * Protect admin routes with Bearer JWT authentication.
 */
const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401);
      throw new Error('Not authorized, token missing');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401);
      throw new Error('Not authorized, token missing');
    }

    const decoded = jwt.verify(token, JWT_SECRET());
    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      res.status(401);
      throw new Error('Not authorized, account not found');
    }

    req.admin = admin;
    return next();
  } catch (error) {
    res.status(401);
    return next(new Error(error.message.includes('Not authorized') ? error.message : 'Not authorized, invalid or expired token'));
  }
};

module.exports = { protectAdmin, JWT_SECRET };
