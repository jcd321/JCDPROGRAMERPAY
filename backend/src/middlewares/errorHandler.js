// Centralized error handling middleware

export const errorHandler = (err, req, res, next) => {
  console.error("Error occurred:", err);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Ha ocurrido un error interno en el servidor.";

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined
  });
};
