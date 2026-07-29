const express = require('express');
const {
  getPortfolioItems,
  getAllPortfolioItemsAdmin,
  getPortfolioItem,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem
} = require('../controllers/portfolioController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', getPortfolioItems);

// Admin
router.get('/admin/all', protect, getAllPortfolioItemsAdmin);
router.post('/', protect, createPortfolioItem);
router.put('/:id', protect, updatePortfolioItem);
router.delete('/:id', protect, deletePortfolioItem);

// Public (kept after /admin/all so that path isn't swallowed by :id)
router.get('/:id', getPortfolioItem);

module.exports = router;
