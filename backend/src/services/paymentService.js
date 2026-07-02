import { MOCK_CARDS, transactions } from "../config/constants.js";

// Custom error classes
export class PaymentError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

class InsufficientFundsError extends PaymentError {
  constructor(message = "Fondos insuficientes") {
    super(message, 402); // 402 Payment Required
  }
}

class CardExpiredError extends PaymentError {
  constructor(message = "Tarjeta vencida") {
    super(message, 400); // 400 Bad Request
  }
}

class CardBlockedError extends PaymentError {
  constructor(message = "Tarjeta bloqueada por el emisor") {
    super(message, 403); // 403 Forbidden
  }
}

class CardNotFoundError extends PaymentError {
  constructor(message = "Tarjeta no registrada en el Sandbox de pruebas") {
    super(message, 404); // 404 Not Found
  }
}

export const processPaymentService = async ({ cardNumber, cardholderName, expiry, cvv, amount }) => {
  // Simulate network delay of 1.2 seconds for realistic payment processing
  await new Promise((resolve) => setTimeout(resolve, 1200));

  // Find matching mock card
  const mockCard = MOCK_CARDS.find((card) => card.number === cardNumber);

  if (!mockCard) {
    throw new CardNotFoundError(
      "Esta tarjeta no está registrada en nuestro Sandbox de pruebas. Por favor, utilice una de las tarjetas predefinidas de demostración."
    );
  }

  // 1. Check card expiration (already validated by middleware generally, but service confirms)
  if (mockCard.status === "expired") {
    throw new CardExpiredError(mockCard.statusMessage);
  }

  // 2. Check if card is blocked
  if (mockCard.status === "blocked") {
    throw new CardBlockedError(mockCard.statusMessage);
  }

  // 3. Check cardholder name matches (case-insensitive simulation)
  if (mockCard.name.toLowerCase() !== cardholderName.toLowerCase()) {
    throw new PaymentError("El nombre del titular no coincide con el registro del banco.", 400);
  }

  // 4. Check CVV
  if (mockCard.cvv !== cvv) {
    throw new PaymentError("Código de seguridad CVV incorrecto.", 400);
  }

  // 5. Check balance / insufficient funds
  if (amount > mockCard.balance) {
    throw new InsufficientFundsError(
      `${mockCard.statusMessage} (Monto solicitado: $${amount.toFixed(2)}, Saldo disponible: $${mockCard.balance.toFixed(2)})`
    );
  }

  // Deduct balance (simulation)
  mockCard.balance -= amount;

  // Save successful transaction
  const newTransaction = {
    id: `tx_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
    amount,
    currency: "USD",
    cardBrand: mockCard.brand,
    cardLast4: cardNumber.slice(-4),
    cardholderName: mockCard.name,
    status: "approved",
    message: "Transacción aprobada y liquidada con éxito",
    timestamp: new Date().toISOString()
  };

  transactions.unshift(newTransaction); // Add to beginning

  return newTransaction;
};

export const getTransactionsService = () => {
  return transactions;
};
