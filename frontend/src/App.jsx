import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { FlashcardProvider } from "./context/FlashcardContext";
import AdminDashboard from "./pages/AdminDashboard";
import Cart from "./pages/Cart";
import Catalogue from "./pages/Catalogue";
import Home from "./pages/Home";
import LoginPage from "./pages/LoginPage";
import NearExpiryOffers from "./pages/NearExpiryOffers";
import Orders from "./pages/Orders";
import ProductDetails from "./pages/ProductDetails";
import SignupPage from "./pages/SignupPage";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm font-semibold text-slate-500">
        Verifying session...
      </div>
    );
  }
  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: `${location.pathname}${location.search}` }} replace />
  );
}

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm font-semibold text-slate-500">
        Verifying administrator access...
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: "/admin" }} replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <FlashcardProvider>
            <div className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/register" element={<Navigate to="/signup" replace />} />

                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Home />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/catalogue"
                  element={
                    <ProtectedRoute>
                      <Catalogue />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/products/:id"
                  element={
                    <ProtectedRoute>
                      <ProductDetails />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/cart"
                  element={
                    <ProtectedRoute>
                      <Cart />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/offers"
                  element={
                    <ProtectedRoute>
                      <NearExpiryOffers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <Orders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <footer className="mt-16 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
              SCRAPLESS-CART · Fresh Neighborhood Market &amp; Curated Daily Savings
            </footer>
            </div>
          </FlashcardProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
