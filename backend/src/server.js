import dotenv from "dotenv";
import app from "./app.js";

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(` JCDPROGRAMERPAY SECURE SERVER RUNNING            `);
  console.log(` Port: ${PORT}                                       `);
  console.log(` Sandbox Environment: ACTIVE                       `);
  console.log(` Access UI at: http://localhost:${PORT}             `);
  console.log(`===================================================`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received. Shutting down gracefully...");
  server.close(() => {
    console.log("Http server closed.");
  });
});
