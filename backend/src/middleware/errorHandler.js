// Central error handling.
// `notFound` runs when no route matched; `errorHandler` receives everything that
// was thrown (or passed to next()) inside controllers and formats one JSON shape.

function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars -- Express needs all four arguments to treat this as an error handler.
function errorHandler(err, req, res, next) {
  // Mongoose validation errors and our ApiError both carry a usable status code.
  let statusCode = err.statusCode || 500;

  if (err.name === "ValidationError") statusCode = 400;
  if (err.name === "CastError") statusCode = 400; // e.g. a malformed ObjectId

  // Only unexpected (500) errors need the full stack trace in the logs.
  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    message: err.message || "Something went wrong.",
  });
}

module.exports = { notFound, errorHandler };
