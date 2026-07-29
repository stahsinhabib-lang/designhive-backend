const express = require('express');
const {
  createContactRequest,
  getContactRequests,
  getContactRequest,
  updateContactRequest,
  deleteContactRequest
} = require('../controllers/contactController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public - client submits a request
router.post('/', createContactRequest);

// Admin - view / manage submitted requests
router.get('/', protect, getContactRequests);
router.get('/:id', protect, getContactRequest);
router.put('/:id', protect, updateContactRequest);
router.delete('/:id', protect, deleteContactRequest);

module.exports = router;
