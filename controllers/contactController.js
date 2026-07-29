const ContactRequest = require('../models/ContactRequest');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// @desc    Submit a new client request / contact form
// @route   POST /api/contact
// @access  Public
const createContactRequest = asyncHandler(async (req, res) => {
  const { clientName, email, budget, brief } = req.body;

  if (!clientName || !email || !brief) {
    throw new ApiError(400, 'clientName, email and brief are required');
  }

  const request = await ContactRequest.create({ clientName, email, budget, brief });
  res.status(201).json({ success: true, data: request });
});

// @desc    Fetch client requests, with optional sort and status filter
// @route   GET /api/contact?status=new&sort=-createdAt
// @access  Private (admin)
const getContactRequests = asyncHandler(async (req, res) => {
  const { status, sort } = req.query;

  const filter = {};
  if (status) filter.status = status;

  const sortBy = sort ? sort.split(',').join(' ') : '-createdAt';

  const requests = await ContactRequest.find(filter).sort(sortBy);
  res.status(200).json({ success: true, count: requests.length, data: requests });
});

// @desc    Get a single client request
// @route   GET /api/contact/:id
// @access  Private (admin)
const getContactRequest = asyncHandler(async (req, res) => {
  const request = await ContactRequest.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Client request not found');
  res.status(200).json({ success: true, data: request });
});

// @desc    Update a client request (typically its status)
// @route   PUT /api/contact/:id
// @access  Private (admin)
const updateContactRequest = asyncHandler(async (req, res) => {
  const request = await ContactRequest.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!request) throw new ApiError(404, 'Client request not found');
  res.status(200).json({ success: true, data: request });
});

// @desc    Delete a client request
// @route   DELETE /api/contact/:id
// @access  Private (admin)
const deleteContactRequest = asyncHandler(async (req, res) => {
  const request = await ContactRequest.findByIdAndDelete(req.params.id);
  if (!request) throw new ApiError(404, 'Client request not found');
  res.status(200).json({ success: true, message: 'Client request deleted', data: { id: req.params.id } });
});

module.exports = {
  createContactRequest,
  getContactRequests,
  getContactRequest,
  updateContactRequest,
  deleteContactRequest
};
