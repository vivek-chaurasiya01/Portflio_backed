const express = require('express');
const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const {
  requireFields,
  requireDbConnection,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDbConnection);

router
  .route('/')
  .get(getServices)
  .post(protectAdmin, upload.single('image'), requireFields(['title', 'description']), createService);

router
  .route('/:id')
  .get(getServiceById)
  .put(protectAdmin, upload.single('image'), updateService)
  .delete(protectAdmin, deleteService);

module.exports = router;
