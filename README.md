# JCDPROGRAMERPAY

Pasarela de pago sandbox con arquitectura full-stack. Simula procesamiento de tarjetas, validación en tiempo real y historial de transacciones con una API REST y una interfaz interactiva.

## Stack

- **Backend:** Node.js + Express (ES Modules)
- **Frontend:** HTML5, CSS3 y JavaScript vanilla (servido por Express)

## Estructura

```
JCDPROGRAMERPAY/
├── backend/
│   └── src/
│       ├── config/        # Tarjetas de prueba y transacciones mock
│       ├── controllers/   # Controladores HTTP
│       ├── middlewares/   # Validación de entrada y manejo de errores
│       ├── routes/        # Rutas REST de pagos
│       ├── services/      # Lógica de negocio del gateway
│       ├── app.js         # Configuración de Express
│       └── server.js      # Punto de entrada del servidor
├── frontend/
│   └── src/               # UI (index.html, app.js, styles.css)
├── run.bat                # Instala dependencias y lanza el servidor (Windows)
└── README.md
```

## Requisitos

- [Node.js](https://nodejs.org/) (LTS, v18 o superior)

## Inicio rápido

### Opción 1: Script automático (Windows)

```bash
run.bat
```

### Opción 2: Manual

```bash
cd backend
npm install
npm run dev
```

Copia `backend/.env.example` a `backend/.env` si quieres cambiar el puerto (por defecto `5000`).

## URLs locales

| Servicio        | URL                                              |
|-----------------|--------------------------------------------------|
| App (UI)        | http://localhost:5000                            |
| API — Procesar  | `POST` http://localhost:5000/api/v1/payments/process |
| API — Historial | `GET` http://localhost:5000/api/v1/payments/transactions |

## Tarjetas de prueba (Sandbox)

Usa los botones de autocompletado en la UI o ingresa estos datos manualmente:

| Marca        | Número              | Titular     | Venc.  | CVV  | Resultado esperado      |
|--------------|---------------------|-------------|--------|------|-------------------------|
| Visa         | 4111 2222 3333 4444 | John Doe    | 12/29  | 123  | Pago aprobado           |
| Mastercard   | 5555 6666 7777 8888 | Jane Smith  | 09/28  | 456  | Fondos insuficientes    |
| Amex         | 3782 8224 6310 005  | Alice Jones | 01/23  | 8888 | Tarjeta vencida         |
| Discover     | 6011 1111 1111 1117 | Bob Miller  | 05/30  | 789  | Tarjeta bloqueada       |

## API de ejemplo

**Procesar pago:**

```bash
curl -X POST http://localhost:5000/api/v1/payments/process \
  -H "Content-Type: application/json" \
  -d "{\"cardNumber\":\"4111 2222 3333 4444\",\"cardholderName\":\"John Doe\",\"expiry\":\"12/29\",\"cvv\":\"123\",\"amount\":50.00}"
```

**Obtener historial:**

```bash
curl http://localhost:5000/api/v1/payments/transactions
```
