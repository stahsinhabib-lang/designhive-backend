// Small helper so controllers can throw an error with a specific HTTP status.
// e.g. throw new ApiError(404, 'Portfolio item not found');
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ApiError;
