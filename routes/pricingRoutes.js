const express = require('express');
const {
  getPricingPackages,
  createPricingPackage,
  updatePricingPackage,
  deletePricingPackage
} = require('../controllers/pricingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', getPricingPackages);

// Admin
router.post('/', protect, createPricingPackage);
router.put('/:id', protect, updatePricingPackage);
router.delete('/:id', protect, deletePricingPackage);

module.exports = router;
