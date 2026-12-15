const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const { removeUploadedFile } = require('../middleware/uploadMiddleware');

function sanitizeAdmin(admin) {
  return {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    phone: admin.phone,
    bio: admin.bio,
    avatar: admin.avatar,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
}

function generateToken(adminId) {
  return jwt.sign({ id: adminId }, JWT_SECRET(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Login admin with email and password.
 * POST /api/auth/login
 */
const loginAdmin = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    const token = generateToken(admin._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      data: sanitizeAdmin(admin),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get logged-in admin profile.
 * GET /api/auth/profile
 */
const getProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: sanitizeAdmin(req.admin),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update logged-in admin profile (details, optional avatar, optional password).
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!admin) {
      res.status(404);
      throw new Error('Admin account not found');
    }

    const { name, email, phone, bio, currentPassword, newPassword } = req.body;
    const oldAvatar = admin.avatar;

    if (name !== undefined && name.trim()) admin.name = name.trim();
    if (email !== undefined && email.trim()) admin.email = email.toLowerCase().trim();
    if (phone !== undefined) admin.phone = phone.trim();
    if (bio !== undefined) admin.bio = bio.trim();

    if (newPassword && newPassword.trim()) {
      if (!currentPassword) {
        res.status(400);
        throw new Error('Current password is required to set a new password');
      }
      const isValid = await admin.comparePassword(currentPassword);
      if (!isValid) {
        res.status(400);
        throw new Error('Current password is incorrect');
      }
      admin.password = newPassword.trim();
    }

    if (req.file) {
      admin.avatar = `/uploads/${req.file.filename}`;
    }

    const updated = await admin.save();

    if (req.file && oldAvatar && oldAvatar !== updated.avatar) {
      removeUploadedFile(oldAvatar);
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: sanitizeAdmin(updated),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { loginAdmin, getProfile, updateProfile };
