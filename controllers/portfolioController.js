const Portfolio = require('../models/Portfolio');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// @desc    Get all published portfolio items
// @route   GET /api/portfolio
// @access  Public
const getPortfolioItems = asyncHandler(async (req, res) => {
  const items = await Portfolio.find({ status: 'published' }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: items.length, data: items });
});

// @desc    Get all portfolio items regardless of status (drafts/archived included)
// @route   GET /api/portfolio/admin/all
// @access  Private (admin)
const getAllPortfolioItemsAdmin = asyncHandler(async (req, res) => {
  const items = await Portfolio.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: items.length, data: items });
});

// @desc    Get single portfolio item
// @route   GET /api/portfolio/:id
// @access  Public
const getPortfolioItem = asyncHandler(async (req, res) => {
  const item = await Portfolio.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Portfolio item not found');
  res.status(200).json({ success: true, data: item });
});

// @desc    Create a portfolio item
// @route   POST /api/portfolio
// @access  Private (admin)
const createPortfolioItem = asyncHandler(async (req, res) => {
  const { title, description, category, projectUrl, status } = req.body;

  if (!title || !description) {
    throw new ApiError(400, 'Title and description are required');
  }

  const item = await Portfolio.create({ title, description, category, projectUrl, status });
  res.status(201).json({ success: true, data: item });
});

// @desc    Update a portfolio item
// @route   PUT /api/portfolio/:id
// @access  Private (admin)
const updatePortfolioItem = asyncHandler(async (req, res) => {
  const item = await Portfolio.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!item) throw new ApiError(404, 'Portfolio item not found');
  res.status(200).json({ success: true, data: item });
});

// @desc    Delete a portfolio item
// @route   DELETE /api/portfolio/:id
// @access  Private (admin)
const deletePortfolioItem = asyncHandler(async (req, res) => {
  const item = await Portfolio.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Portfolio item not found');
  res.status(200).json({ success: true, message: 'Portfolio item deleted', data: { id: req.params.id } });
});

module.exports = {
  getPortfolioItems,
  getAllPortfolioItemsAdmin,
  getPortfolioItem,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem
};
