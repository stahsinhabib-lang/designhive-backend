// Wraps an async route/controller so thrown errors are forwarded to next()
// instead of needing a try/catch block in every controller function.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
