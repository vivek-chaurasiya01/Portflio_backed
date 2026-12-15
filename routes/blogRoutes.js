const express = require('express');
const {
  createBlog,
  getBlogs,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
} = require('../controllers/blogController');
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
  .get(getBlogs)
  .post(protectAdmin, upload.single('coverImage'), requireFields(['title', 'content']), createBlog);

router
  .route('/:slug')
  .get(getBlogBySlug)
  .put(protectAdmin, upload.single('coverImage'), updateBlog)
  .delete(protectAdmin, deleteBlog);

module.exports = router;
