// Global error handling middleware
export const errorHandler = (err, req, res, next) => {
  console.error("Error:", {
    message: err.message,
    code: err.code,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      status: "Error",
      message: "Invalid or malformed token",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      status: "Error",
      message: "Token has expired",
    });
  }

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));

    return res.status(422).json({
      status: "Validation Error",
      message: "Database validation failed",
      errors,
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({
      status: "Conflict",
      message: `A record with this ${field} already exists`,
      field,
    });
  }

  // Default error response
  res.status(err.statusCode || 500).json({
    status: "Error",
    message: err.message || "Something went wrong",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

// Async error wrapper for routes
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
