// JCDPROGRAMERPAY CLIENT-SIDE ROUTINES

// Selectors
const creditCard = document.getElementById("creditCard");
const cardTypeLogo = document.getElementById("cardTypeLogo");
const cardNumberDisplay = document.getElementById("cardNumberDisplay");
const cardHolderDisplay = document.getElementById("cardHolderDisplay");
const cardExpiryDisplay = document.getElementById("cardExpiryDisplay");
const cardCvvDisplay = document.getElementById("cardCvvDisplay");

const paymentForm = document.getElementById("paymentForm");
const inputHolder = document.getElementById("inputHolder");
const inputNumber = document.getElementById("inputNumber");
const inputExpiry = document.getElementById("inputExpiry");
const inputCvv = document.getElementById("inputCvv");
const inputAmount = document.getElementById("inputAmount");
const payButton = document.getElementById("payButton");

const summarySubtotal = document.getElementById("summarySubtotal");
const summaryTotal = document.getElementById("summaryTotal");
const transactionHistoryBody = document.getElementById("transactionHistoryBody");
const refreshHistoryBtn = document.getElementById("refreshHistory");
const toastContainer = document.getElementById("toastContainer");

// Hardcoded Demo Cards Info (must sync with backend/src/config/constants.js)
const DEMO_CARDS = {
  visa: {
    number: "4111 2222 3333 4444",
    name: "John Doe",
    expiry: "12/29",
    cvv: "123"
  },
  mastercard: {
    number: "5555 6666 7777 8888",
    name: "Jane Smith",
    expiry: "09/28",
    cvv: "456"
  },
  amex: {
    number: "3782 8224 6310 005",
    name: "Alice Jones",
    expiry: "01/23",
    cvv: "8888"
  },
  discover: {
    number: "6011 1111 1111 1117",
    name: "Bob Miller",
    expiry: "05/30",
    cvv: "789"
  }
};

// Start application
document.addEventListener("DOMContentLoaded", () => {
  loadTransactionHistory();
  initFormListeners();
  initAutofillListeners();
});

// Format amount to update summary
inputAmount.addEventListener("input", (e) => {
  let val = parseFloat(e.target.value);
  if (isNaN(val) || val <= 0) {
    val = 0.00;
  }
  const formatted = `$${val.toFixed(2)}`;
  summarySubtotal.textContent = formatted;
  summaryTotal.textContent = formatted;
});

// Input validation helper
const showError = (inputEl, errorEl, message) => {
  inputEl.closest(".input-group").classList.add("invalid");
  errorEl.textContent = message;
};

const clearError = (inputEl, errorEl) => {
  inputEl.closest(".input-group").classList.remove("invalid");
  errorEl.textContent = "";
};

// Card Formatter & Listener Logic
function initFormListeners() {
  // 1. Holder Name
  inputHolder.addEventListener("input", (e) => {
    let cleanVal = e.target.value.replace(/[^a-zA-Z\s]/g, "");
    e.target.value = cleanVal;
    cardHolderDisplay.textContent = cleanVal ? cleanVal.toUpperCase() : "NOMBRE COMPLETO";
    clearError(inputHolder, document.getElementById("errorHolder"));
  });

  // 2. Card Number Formatting
  inputNumber.addEventListener("input", (e) => {
    // Remove non-digit characters
    let value = e.target.value.replace(/\D/g, "");
    
    // Auto-spacing every 4 characters
    let formatted = "";
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += " ";
      }
      formatted += value[i];
    }
    e.target.value = formatted;
    
    // Card brand check on display
    detectCardBrand(value);
    
    cardNumberDisplay.textContent = formatted ? formatted : "•••• •••• •••• ••••";
    clearError(inputNumber, document.getElementById("errorNumber"));
  });

  // 3. Expiration date (MM/YY) auto-formatting
  inputExpiry.addEventListener("input", (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 2) {
      value = value.substring(0, 2) + "/" + value.substring(2, 4);
    }
    e.target.value = value;
    cardExpiryDisplay.textContent = value ? value : "MM/YY";
    clearError(inputExpiry, document.getElementById("errorExpiry"));
  });

  // 4. CVV Focus and Input
  inputCvv.addEventListener("input", (e) => {
    let value = e.target.value.replace(/\D/g, "");
    e.target.value = value;
    
    let bulletPlaceholder = "•".repeat(value.length);
    cardCvvDisplay.textContent = bulletPlaceholder ? bulletPlaceholder : "•••";
    clearError(inputCvv, document.getElementById("errorCvv"));
  });

  inputCvv.addEventListener("focus", () => {
    creditCard.classList.add("flipped");
  });

  inputCvv.addEventListener("blur", () => {
    creditCard.classList.remove("flipped");
  });

  // Form Submission
  paymentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (validateForm()) {
      await processPaymentRequest();
    }
  });

  refreshHistoryBtn.addEventListener("click", () => {
    loadTransactionHistory();
  });
}

// Autofill functionality for sandbox
function initAutofillListeners() {
  document.querySelectorAll(".demo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cardType = btn.getAttribute("data-card");
      const cardData = DEMO_CARDS[cardType];
      
      if (!cardData) return;

      // Fill in inputs with cool glow effect
      inputHolder.value = cardData.name;
      inputNumber.value = cardData.number;
      inputExpiry.value = cardData.expiry;
      inputCvv.value = cardData.cvv;
      
      // Auto trigger styling updates
      cardHolderDisplay.textContent = cardData.name.toUpperCase();
      cardNumberDisplay.textContent = cardData.number;
      cardExpiryDisplay.textContent = cardData.expiry;
      cardCvvDisplay.textContent = "•".repeat(cardData.cvv.length);
      
      const cleanNum = cardData.number.replace(/\s+/g, "");
      detectCardBrand(cleanNum);

      // Flash animation on card container to show autofill
      creditCard.style.animation = "none";
      setTimeout(() => {
        creditCard.style.animation = "pulse-magic 0.6s ease";
      }, 10);

      // Clear errors
      clearError(inputHolder, document.getElementById("errorHolder"));
      clearError(inputNumber, document.getElementById("errorNumber"));
      clearError(inputExpiry, document.getElementById("errorExpiry"));
      clearError(inputCvv, document.getElementById("errorCvv"));
      
      showToast("Tarjeta Autocompletada", `Se cargó la tarjeta ficticia ${cardType.toUpperCase()} para simular su flujo.`, "success");
    });
  });
}

// Detect and style card visual depending on brand
function detectCardBrand(digits) {
  // Clear brands
  creditCard.classList.remove("brand-visa", "brand-mastercard", "brand-amex", "brand-discover");
  
  if (digits.startsWith("4")) {
    creditCard.classList.add("brand-visa");
    cardTypeLogo.innerHTML = '<i class="fa-brands fa-cc-visa"></i>';
  } else if (digits.startsWith("5")) {
    creditCard.classList.add("brand-mastercard");
    cardTypeLogo.innerHTML = '<i class="fa-brands fa-cc-mastercard"></i>';
  } else if (digits.startsWith("34") || digits.startsWith("37")) {
    creditCard.classList.add("brand-amex");
    cardTypeLogo.innerHTML = '<i class="fa-brands fa-cc-amex"></i>';
  } else if (digits.startsWith("6011")) {
    creditCard.classList.add("brand-discover");
    cardTypeLogo.innerHTML = '<i class="fa-brands fa-cc-discover"></i>';
  } else {
    cardTypeLogo.innerHTML = '<i class="fa-solid fa-credit-card"></i>';
  }
}

// Toast Notifications handler
function showToast(title, message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  const icon = type === "success" 
    ? '<i class="fa-solid fa-circle-check toast-icon"></i>' 
    : '<i class="fa-solid fa-circle-xmark toast-icon"></i>';
    
  toast.innerHTML = `
    ${icon}
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close"><i class="fa-solid fa-xmark"></i></button>
  `;
  
  toastContainer.appendChild(toast);
  
  // Close handler
  toast.querySelector(".toast-close").addEventListener("click", () => {
    closeToast(toast);
  });
  
  // Auto close
  setTimeout(() => {
    closeToast(toast);
  }, 5000);
}

function closeToast(toast) {
  toast.classList.add("fade-out");
  toast.addEventListener("animationend", () => {
    toast.remove();
  });
}

// Client validation
function validateForm() {
  let isValid = true;
  
  // Holder Name
  if (!inputHolder.value.trim()) {
    showError(inputHolder, document.getElementById("errorHolder"), "Ingrese el nombre del titular.");
    isValid = false;
  } else {
    clearError(inputHolder, document.getElementById("errorHolder"));
  }

  // Card Number
  const cleanNumber = inputNumber.value.replace(/\s+/g, "");
  if (!cleanNumber) {
    showError(inputNumber, document.getElementById("errorNumber"), "Ingrese el número de la tarjeta.");
    isValid = false;
  } else if (!/^\d{13,19}$/.test(cleanNumber)) {
    showError(inputNumber, document.getElementById("errorNumber"), "Número de tarjeta inválido (13-19 dígitos).");
    isValid = false;
  } else {
    clearError(inputNumber, document.getElementById("errorNumber"));
  }

  // Expiry
  const expiry = inputExpiry.value;
  if (!expiry) {
    showError(inputExpiry, document.getElementById("errorExpiry"), "Ingrese vencimiento.");
    isValid = false;
  } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    showError(inputExpiry, document.getElementById("errorExpiry"), "Formato MM/YY requerido.");
    isValid = false;
  } else {
    clearError(inputExpiry, document.getElementById("errorExpiry"));
  }

  // CVV
  const cvv = inputCvv.value;
  if (!cvv) {
    showError(inputCvv, document.getElementById("errorCvv"), "Ingrese el código CVV.");
    isValid = false;
  } else if (!/^\d{3,4}$/.test(cvv)) {
    showError(inputCvv, document.getElementById("errorCvv"), "Debe tener 3 o 4 dígitos.");
    isValid = false;
  } else {
    clearError(inputCvv, document.getElementById("errorCvv"));
  }

  // Amount
  const amount = parseFloat(inputAmount.value);
  if (isNaN(amount) || amount <= 0) {
    showError(inputAmount, document.getElementById("errorAmount"), "Monto debe ser mayor que cero.");
    isValid = false;
  } else {
    clearError(inputAmount, document.getElementById("errorAmount"));
  }

  return isValid;
}

// POST Payment request
async function processPaymentRequest() {
  // UI Loading State
  payButton.disabled = true;
  payButton.querySelector(".btn-text").classList.add("hidden");
  payButton.querySelector(".btn-spinner").classList.remove("hidden");
  
  const payload = {
    cardNumber: inputNumber.value,
    cardholderName: inputHolder.value,
    expiry: inputExpiry.value,
    cvv: inputCvv.value,
    amount: parseFloat(inputAmount.value)
  };

  try {
    const response = await fetch("/api/v1/payments/process", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (response.ok && result.success) {
      showToast("Pago Aprobado", `ID de Transacción: ${result.data.id}. El pago por $${result.data.amount.toFixed(2)} fue exitoso.`, "success");
      paymentForm.reset();
      resetVisualCard();
    } else {
      showToast("Error de Pago", result.message || "La transacción no pudo ser autorizada.", "error");
    }
  } catch (error) {
    console.error("Payment API Error:", error);
    showToast("Error de Red", "No se pudo conectar con el servidor de la pasarela.", "error");
  } finally {
    // Restore UI State
    payButton.disabled = false;
    payButton.querySelector(".btn-text").classList.remove("hidden");
    payButton.querySelector(".btn-spinner").classList.add("hidden");
    // Reload history
    loadTransactionHistory();
  }
}

// GET Transaction history
async function loadTransactionHistory() {
  try {
    const response = await fetch("/api/v1/payments/transactions");
    if (!response.ok) throw new Error("HTTP error " + response.status);
    
    const result = await response.json();
    if (!result.success) throw new Error(result.message);

    renderHistoryTable(result.data);
  } catch (error) {
    console.error("Load History Error:", error);
    transactionHistoryBody.innerHTML = `
      <tr class="error-row">
        <td colspan="4"><i class="fa-solid fa-triangle-exclamation"></i> Error al cargar transacciones.</td>
      </tr>
    `;
  }
}

function renderHistoryTable(transactionsList) {
  if (!transactionsList || transactionsList.length === 0) {
    transactionHistoryBody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; color: var(--text-muted);">No hay transacciones registradas.</td>
      </tr>
    `;
    return;
  }

  transactionHistoryBody.innerHTML = "";
  
  transactionsList.forEach((tx) => {
    const row = document.createElement("tr");
    
    // Card Brand Icon Helper
    let brandIcon = '<i class="fa-solid fa-credit-card"></i>';
    if (tx.cardBrand === "visa") brandIcon = '<i class="fa-brands fa-cc-visa" style="color:#00e5ff"></i>';
    else if (tx.cardBrand === "mastercard") brandIcon = '<i class="fa-brands fa-cc-mastercard" style="color:#ff9900"></i>';
    else if (tx.cardBrand === "amex") brandIcon = '<i class="fa-brands fa-cc-amex" style="color:#00aaff"></i>';
    else if (tx.cardBrand === "discover") brandIcon = '<i class="fa-brands fa-cc-discover" style="color:#ff3300"></i>';

    const date = new Date(tx.timestamp);
    const timeFormatted = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const statusText = tx.status === "approved" ? "Aprobado" : "Fallido";
    const statusClass = tx.status === "approved" ? "approved" : "failed";

    row.innerHTML = `
      <td>
        <div style="font-weight:600; font-size:12px;">${tx.id}</div>
        <div style="color:var(--text-muted); font-size:10px;">${timeFormatted}</div>
      </td>
      <td>
        <span style="margin-right:6px">${brandIcon}</span>
        <span>•••• ${tx.cardLast4}</span>
      </td>
      <td class="tx-amount">$${tx.amount.toFixed(2)}</td>
      <td>
        <span class="status-badge ${statusClass}">${statusText}</span>
      </td>
    `;
    
    transactionHistoryBody.appendChild(row);
  });
}

function resetVisualCard() {
  cardHolderDisplay.textContent = "NOMBRE COMPLETO";
  cardNumberDisplay.textContent = "•••• •••• •••• ••••";
  cardExpiryDisplay.textContent = "MM/YY";
  cardCvvDisplay.textContent = "•••";
  detectCardBrand("");
  inputAmount.value = "250.00";
  summarySubtotal.textContent = "$250.00";
  summaryTotal.textContent = "$250.00";
}
