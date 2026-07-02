// Mock database for payment gateway transactions and fake credit/debit cards

export const MOCK_CARDS = [
  {
    number: "4111222233334444",
    name: "John Doe",
    expiry: "12/29",
    cvv: "123",
    brand: "visa",
    status: "approved",
    balance: 5000.00,
    statusMessage: "Pago aprobado con éxito"
  },
  {
    number: "5555666677778888",
    name: "Jane Smith",
    expiry: "09/28",
    cvv: "456",
    brand: "mastercard",
    status: "insufficient_funds",
    balance: 15.00, // payments over $15 will fail with insufficient funds
    statusMessage: "Error: Fondos insuficientes en la cuenta"
  },
  {
    number: "378282246310005",
    name: "Alice Jones",
    expiry: "01/23", // Expired
    cvv: "8888", // Amex has 4-digit CVV
    brand: "amex",
    status: "expired",
    balance: 2000.00,
    statusMessage: "Error: La tarjeta ha expirado"
  },
  {
    number: "6011111111111117",
    name: "Bob Miller",
    expiry: "05/30",
    cvv: "789",
    brand: "discover",
    status: "blocked",
    balance: 1000.00,
    statusMessage: "Error: Tarjeta bloqueada. Contacte a su banco"
  }
];

// In-memory transactions database
export const transactions = [
  {
    id: "tx_001",
    amount: 125.50,
    currency: "USD",
    cardBrand: "visa",
    cardLast4: "4444",
    cardholderName: "John Doe",
    status: "approved",
    message: "Pago de prueba inicial",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
  },
  {
    id: "tx_002",
    amount: 85.00,
    currency: "USD",
    cardBrand: "mastercard",
    cardLast4: "8888",
    cardholderName: "Jane Smith",
    status: "failed",
    message: "Fondos insuficientes",
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString() // 1 hour ago
  }
];
