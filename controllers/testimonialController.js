const Testimonial = require('../models/Testimonial');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// @desc    Submit a testimonial (goes in unapproved until admin reviews it)
// @route   POST /api/testimonials
// @access  Public
const createTestimonial = asyncHandler(async (req, res) => {
  const { name, role, quote } = req.body;

  if (!name || !quote) {
    throw new ApiError(400, 'Name and quote are required');
  }

  const testimonial = await Testimonial.create({ name, role, quote });
  res.status(201).json({ success: true, data: testimonial });
});

// @desc    Get approved testimonials (for public display)
// @route   GET /api/testimonials
// @access  Public
const getApprovedTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ approved: true }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: testimonials.length, data: testimonials });
});

// @desc    Get every testimonial, approved or not
// @route   GET /api/testimonials/admin/all
// @access  Private (admin)
const getAllTestimonialsAdmin = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: testimonials.length, data: testimonials });
});

// @desc    Approve a testimonial so it becomes publicly visible
// @route   PATCH /api/testimonials/:id/approve
// @access  Private (admin)
const approveTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findByIdAndUpdate(
    req.params.id,
    { approved: true },
    { new: true }
  );
  if (!testimonial) throw new ApiError(404, 'Testimonial not found');
  res.status(200).json({ success: true, data: testimonial });
});

// @desc    Delete a testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private (admin)
const deleteTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found');
  res.status(200).json({ success: true, message: 'Testimonial deleted', data: { id: req.params.id } });
});

module.exports = {
  createTestimonial,
  getApprovedTestimonials,
  getAllTestimonialsAdmin,
  approveTestimonial,
  deleteTestimonial
};
