import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import paymentRoutes from "./routes/paymentRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Enable CORS
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// API Routes
app.use("/api/v1/payments", paymentRoutes);

// Serve static frontend files
const frontendPath = path.join(__dirname, "../../frontend/src");
app.use(express.static(frontendPath));

// Fallback to serving index.html for any frontend routing
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return next();
  }
  res.sendFile(path.join(frontendPath, "index.html"));
});

// Centralized error handler
app.use(errorHandler);

export default app;
