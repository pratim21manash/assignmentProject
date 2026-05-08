export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const TryError = (message, statusCode = 500) => {
  return new AppError(message, statusCode);
};

export const globalErrorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
    });
  }

  console.error("Unhandled error:", err);

  return res.status(500).json({
    message:
      process.env.NODE_ENV === "dev" ? err.message : "Internal server error",
  });
};
