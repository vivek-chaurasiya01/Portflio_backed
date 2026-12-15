const express = require('express');
const {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
} = require('../controllers/contactController');
const { protectAdmin } = require('../middleware/authMiddleware');
const {
  requireFields,
  requireDbConnection,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDbConnection);

router
  .route('/')
  .get(protectAdmin, getContacts)
  .post(requireFields(['name', 'email', 'message']), createContact);

router
  .route('/:id')
  .patch(protectAdmin, requireFields(['status']), updateContactStatus)
  .delete(protectAdmin, deleteContact);

module.exports = router;
