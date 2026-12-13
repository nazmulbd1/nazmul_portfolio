// A small error class that carries an HTTP status code.
//
// Controllers can simply `throw new ApiError(404, "Message not found")` and the
// central error handler will turn it into a clean JSON response with the right
// status code. Anything thrown without a statusCode becomes a 500.
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

module.exports = ApiError;
