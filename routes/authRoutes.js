const express = require('express');
const {
  loginAdmin,
  getProfile,
  updateProfile,
} = require('../controllers/authController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const {
  requireFields,
  requireDbConnection,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDbConnection);

router.post('/login', requireFields(['email', 'password']), loginAdmin);

router
  .route('/profile')
  .get(protectAdmin, getProfile)
  .put(protectAdmin, upload.single('avatar'), updateProfile);

module.exports = router;
