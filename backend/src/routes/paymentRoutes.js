import express from "express";
import { processPayment, getTransactions } from "../controllers/paymentController.js";
import { validatePaymentInput } from "../middlewares/validator.js";

const router = express.Router();

// Route to process a credit/debit card payment
router.post("/process", validatePaymentInput, processPayment);

// Route to retrieve mock transactions history
router.get("/transactions", getTransactions);

export default router;
