# SCRAPLESS-CART

**AI-Assisted E-Commerce and Near-Expiry Inventory Management Platform**

SCRAPLESS-CART combines a full-featured online grocery storefront with deterministic shelf-life tracking and AI-assisted promotional recommendations. Core eligibility, stock checks, and expiry safety rules are handled deterministically in backend code, while the Google Gemini API optionally converts filtered candidate offers into concise customer-facing recommendation text.

---

## Key Features

- **Customer Storefront & Catalogue**: Browse categories, search products, sort by price, discount, or soonest expiry, and inspect full product details with live remaining shelf life.
- **Deterministic Near-Expiry Detection**: Classifies every product as `EXPIRED`, `NEAR_EXPIRY`, or `NORMAL` using UTC-normalized date comparisons against a configurable threshold (default: `3` days).
- **Safety & Business Rules**:
  - Expired products (`daysRemaining < 0`) are strictly excluded from customer product listings, recommendations, and order checkout.
  - Stock availability and expiry validity are re-verified on the server before order confirmation.
- **Weighted Recommendation Engine**: Filters eligible in-stock near-expiry items and ranks them using normalized weights:
  - **40%** Expiry Closeness
  - **30%** Customer Purchase History
  - **20%** Product Popularity
  - **10%** Discount Percentage
- **Optional Gemini AI Wording**: Sends only anonymized, pre-filtered near-expiry candidate summaries to the Google Gemini API to generate recommendation copy, with a built-in deterministic fallback when `GEMINI_API_KEY` is not set.
- **JWT Authentication & Roles**: Customer and Administrator login/registration (`jsonwebtoken` + `bcryptjs`).
- **Admin Inventory Dashboard**: View all products (including `EXPIRED` and out-of-stock items), adjust the near-expiry threshold days live, and create, edit, or delete inventory items.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React.js (Vite), React Router, Axios, CSS |
| **Backend** | Node.js, Express.js REST API |
| **Database** | MongoDB, Mongoose |
| **Authentication** | JWT (`jsonwebtoken`), `bcryptjs` |
| **AI Service (Optional)** | Google Gemini API (`gemini-2.5-flash`) |

---

## Project Structure

```text
SCRAPLESS_CART/
├── package.json
├── start.bat
├── .env.example
├── server/
│   ├── server.js
│   ├── config/db.js
│   ├── middleware/authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Category.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Recommendation.js
│   │   └── AppConfig.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── recommendationRoutes.js
│   │   └── adminRoutes.js
│   ├── services/
│   │   ├── expiryService.js
│   │   ├── recommendationService.js
│   │   ├── geminiService.js
│   │   └── configService.js
│   ├── seed/seedData.js
│   └── tests/businessLogic.test.js
└── client/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api/axiosClient.js
        ├── context/
        │   ├── AuthContext.jsx
        │   └── CartContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProductCard.jsx
        │   ├── CartDrawer.jsx
        │   ├── Footer.jsx
        │   └── Toast.jsx
        └── pages/
            ├── HomePage.jsx
            ├── ProductsPage.jsx
            ├── ProductDetailsPage.jsx
            ├── RecommendationsPage.jsx
            ├── OrdersPage.jsx
            ├── AdminPage.jsx
            └── LoginPage.jsx
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/scrapless_cart`) or a MongoDB Atlas connection string

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment (Optional)

Copy `.env.example` to `.env` and adjust values as needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/scrapless_cart
JWT_SECRET=scrapless_cart_jwt_secret_change_in_production
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
NEAR_EXPIRY_THRESHOLD_DAYS=3
```

> If `GEMINI_API_KEY` is omitted, recommendation wording automatically uses the deterministic fallback message generator.

### 3. Seed Sample Data

```bash
npm run seed
```

This seeds sample categories, products (including `NEAR_EXPIRY`, `NORMAL`, zero-stock, and an `EXPIRED` demo batch), a sample historical order, and demo accounts.

### 4. Build & Run

**Production / Single-Server Mode (serves React build + API on port `5000`):**

```bash
npm run build
npm start
```

Open `http://localhost:5000`. (On Windows, you can also run `start.bat`.)

**Development Mode (separate Express API and Vite dev server with HMR):**

```bash
# Terminal 1
npm run dev:server

# Terminal 2
npm run dev:client
```

Open `http://localhost:5173`.

---

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Customer** | `user@scrapless.com` | `password123` |
| **Admin** | `admin@scrapless.com` | `admin123` |

---

## API Endpoints

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register customer account | Public |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT | Public |
| `GET` | `/api/auth/me` | Fetch current user profile | JWT |
| `GET` | `/api/products` | List active, non-expired products | Public |
| `GET` | `/api/products/:id` | Get single non-expired product | Public |
| `GET` | `/api/recommendations/:userId` | Ranked near-expiry offers & wording | Public |
| `POST` | `/api/orders` | Validate stock/expiry and create order | JWT |
| `GET` | `/api/orders/my` | Get logged-in customer's orders | JWT |
| `GET` | `/api/admin/inventory` | View all inventory (incl. expired) | Admin JWT |
| `POST` | `/api/admin/products` | Add new product | Admin JWT |
| `PUT` | `/api/admin/products/:id` | Update product details/stock/expiry | Admin JWT |
| `DELETE` | `/api/admin/products/:id` | Delete product | Admin JWT |
| `GET` / `PUT` | `/api/admin/settings` | View/update threshold & weights | Admin JWT |

---

## Running Tests

```bash
npm test
```

Runs unit tests in `server/tests/businessLogic.test.js` verifying `EXPIRED`/`NEAR_EXPIRY`/`NORMAL` classification, timezone-safe date handling, eligible candidate filtering, and weighted recommendation ranking.
