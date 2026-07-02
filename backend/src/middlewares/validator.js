// Middleware for validating payment request body fields

export const validatePaymentInput = (req, res, next) => {
  const { cardNumber, cardholderName, expiry, cvv, amount } = req.body;

  const errors = {};

  // Clean card number (remove spaces)
  const cleanCardNumber = cardNumber ? cardNumber.replace(/\s+/g, "") : "";

  if (!cardNumber) {
    errors.cardNumber = "El número de tarjeta es obligatorio.";
  } else if (!/^\d{13,19}$/.test(cleanCardNumber)) {
    errors.cardNumber = "El número de tarjeta debe tener entre 13 y 19 dígitos numéricos.";
  }

  if (!cardholderName) {
    errors.cardholderName = "El nombre del titular es obligatorio.";
  } else if (cardholderName.trim().length < 3) {
    errors.cardholderName = "El nombre del titular debe tener al menos 3 caracteres.";
  }

  if (!expiry) {
    errors.expiry = "La fecha de vencimiento es obligatoria.";
  } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    errors.expiry = "El formato de fecha de vencimiento debe ser MM/YY.";
  } else {
    // Check if expiry is in the past
    const [month, year] = expiry.split("/").map(Number);
    const now = new Date();
    const currentYear = now.getFullYear() % 100; // Last 2 digits
    const currentMonth = now.getMonth() + 1; // 1-indexed

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.expiry = "La tarjeta ya ha vencido según la fecha actual.";
    }
  }

  if (!cvv) {
    errors.cvv = "El código CVV es obligatorio.";
  } else if (!/^\d{3,4}$/.test(cvv)) {
    errors.cvv = "El código CVV debe tener 3 o 4 dígitos.";
  }

  if (amount === undefined || amount === null) {
    errors.amount = "El monto es obligatorio.";
  } else if (isNaN(amount) || Number(amount) <= 0) {
    errors.amount = "El monto debe ser un número positivo mayor que cero.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Error de validación en los datos ingresados.",
      errors
    });
  }

  // Attach sanitized fields to request body
  req.sanitizedBody = {
    cardNumber: cleanCardNumber,
    cardholderName: cardholderName.trim(),
    expiry,
    cvv,
    amount: Number(amount)
  };

  next();
};
