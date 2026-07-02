import { processPaymentService, getTransactionsService } from "../services/paymentService.js";
import { transactions } from "../config/constants.js";

export const processPayment = async (req, res, next) => {
  try {
    // req.sanitizedBody comes from validatePaymentInput middleware
    const paymentData = req.sanitizedBody;
    
    const result = await processPaymentService(paymentData);

    res.status(200).json({
      success: true,
      message: "Pago procesado con éxito.",
      data: result
    });
  } catch (error) {
    // If it's a simulated payment error, handle it cleanly
    if (error.statusCode) {
      // Log failed transaction in database for transaction history (professional practice)
      const { cardNumber, cardholderName, amount } = req.body;
      const cleanCardNumber = cardNumber ? cardNumber.replace(/\s+/g, "") : "";
      
      const failedTransaction = {
        id: `tx_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        amount: Number(amount) || 0,
        currency: "USD",
        cardBrand: cleanCardNumber.startsWith("4") ? "visa" : 
                    cleanCardNumber.startsWith("5") ? "mastercard" : 
                    cleanCardNumber.startsWith("37") ? "amex" : "discover",
        cardLast4: cleanCardNumber ? cleanCardNumber.slice(-4) : "0000",
        cardholderName: cardholderName || "Desconocido",
        status: "failed",
        message: error.message,
        timestamp: new Date().toISOString()
      };
      
      transactions.unshift(failedTransaction);

      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        transactionId: failedTransaction.id
      });
    }
    
    next(error);
  }
};

export const getTransactions = (req, res, next) => {
  try {
    const list = getTransactionsService();
    res.status(200).json({
      success: true,
      data: list
    });
  } catch (error) {
    next(error);
  }
};
