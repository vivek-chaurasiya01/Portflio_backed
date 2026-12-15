const express = require('express');
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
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
  .get(getProjects)
  .post(protectAdmin, upload.single('image'), requireFields(['title', 'description', 'category']), createProject);

router
  .route('/:id')
  .get(getProjectById)
  .put(protectAdmin, upload.single('image'), updateProject)
  .delete(protectAdmin, deleteProject);

module.exports = router;
