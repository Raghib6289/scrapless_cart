# SCRAPLESS-CART

Production-grade full-stack zero-waste e-commerce platform built with **React (Vite) + Tailwind CSS**, **Node.js + Express.js**, **MongoDB + Mongoose**, and **Google Gemini API (`@google/genai`)**.

## Repository Structure

```
SCRAPLESS_CART/
├── backend/
│   ├── src/
│   │   ├── config/          # db.js, env.js, gemini.js
│   │   ├── controllers/     # authController, productController, orderController, recController
│   │   ├── middleware/      # authMiddleware.js, errorHandler.js
│   │   ├── models/          # User.js, Product.js, Order.js, RecommendationLog.js
│   │   ├── routes/          # authRoutes.js, productRoutes.js, orderRoutes.js, recRoutes.js
│   │   ├── services/        # expiryService.js, recommendationService.js, geminiService.js
│   │   ├── utils/           # seedData.js
│   │   └── app.js
│   ├── tests/
│   │   └── businessLogic.test.js
│   ├── server.js
│   └── .env
└── frontend/
    ├── src/
    │   ├── api/             # axiosClient.js
    │   ├── components/      # Navbar.jsx, ProductCard.jsx, ExpiryBadge.jsx, RecommendationBanner.jsx
    │   ├── context/         # AuthContext.jsx, CartContext.jsx
    │   ├── pages/           # Home.jsx, Catalogue.jsx, ProductDetails.jsx, Cart.jsx, NearExpiryOffers.jsx, AdminDashboard.jsx, AuthPage.jsx, Orders.jsx
    │   └── App.jsx
    └── .env
```

## Quick Start

1. **Seed Database**:
   ```bash
   npm run seed
   ```
2. **Start Backend** (`http://localhost:5000`):
   ```bash
   npm run start:backend
   ```
3. **Start Frontend** (`http://localhost:5173`):
   ```bash
   npm run dev:frontend
   ```

## Demo Credentials

- **Customer**: `customer@scrapless.com` / `Customer@123`
- **Admin**: `admin@scrapless.com` / `Admin@123`
