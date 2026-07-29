const express = require('express');
const {
  createTestimonial,
  getApprovedTestimonials,
  getAllTestimonialsAdmin,
  approveTestimonial,
  deleteTestimonial
} = require('../controllers/testimonialController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', getApprovedTestimonials);
router.post('/', createTestimonial);

// Admin
router.get('/admin/all', protect, getAllTestimonialsAdmin);
router.patch('/:id/approve', protect, approveTestimonial);
router.delete('/:id', protect, deleteTestimonial);

module.exports = router;
