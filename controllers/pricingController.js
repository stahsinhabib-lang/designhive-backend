const Pricing = require('../models/Pricing');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// @desc    Get all price packages (for the public pricing page)
// @route   GET /api/pricing
// @access  Public
const getPricingPackages = asyncHandler(async (req, res) => {
  const packages = await Pricing.find().sort({ order: 1, createdAt: 1 });
  res.status(200).json({ success: true, count: packages.length, data: packages });
});

// @desc    Create a new price package
// @route   POST /api/pricing
// @access  Private (admin)
const createPricingPackage = asyncHandler(async (req, res) => {
  const { tier, amount, unit, features, featured, order } = req.body;

  if (!tier || !amount) {
    throw new ApiError(400, 'Tier and amount are required');
  }

  const pkg = await Pricing.create({ tier, amount, unit, features, featured, order });
  res.status(201).json({ success: true, data: pkg });
});

// @desc    Update a price package
// @route   PUT /api/pricing/:id
// @access  Private (admin)
const updatePricingPackage = asyncHandler(async (req, res) => {
  const pkg = await Pricing.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!pkg) throw new ApiError(404, 'Price package not found');
  res.status(200).json({ success: true, data: pkg });
});

// @desc    Delete a price package
// @route   DELETE /api/pricing/:id
// @access  Private (admin)
const deletePricingPackage = asyncHandler(async (req, res) => {
  const pkg = await Pricing.findByIdAndDelete(req.params.id);
  if (!pkg) throw new ApiError(404, 'Price package not found');
  res.status(200).json({ success: true, message: 'Price package deleted', data: { id: req.params.id } });
});

module.exports = {
  getPricingPackages,
  createPricingPackage,
  updatePricingPackage,
  deletePricingPackage
};
