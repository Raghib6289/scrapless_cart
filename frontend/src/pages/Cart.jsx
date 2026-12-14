import { AlertCircle, ArrowRight, CheckCircle2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ExpiryBadge from "../components/ExpiryBadge";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, clearCart, subtotal, originalTotal, totalSavings } =
    useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const payload = {
        items: items.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),
      };

      const { data } = await axiosClient.post("/orders", payload);
      setPlacedOrder(data.order);
      clearCart();
    } catch (err) {
      setError(
        err.response?.data?.message || "Checkout failed. Please review item availability."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Order Placed Successfully!</h1>
          <p className="mt-1 text-sm text-slate-500">
            Order ID: <span className="font-mono font-semibold text-slate-700">{placedOrder._id}</span>
          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left border border-slate-200">
            <div className="space-y-2 text-sm">
              {placedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span className="text-slate-700">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold text-slate-900">
                    &#8377;{(item.unitPricePaid * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 font-extrabold text-slate-900">
              <span>Total Paid</span>
              <span className="text-emerald-700">&#8377;{placedOrder.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              View My Orders
            </Link>
            <Link
              to="/catalogue"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Your Shopping Cart</h1>
      <p className="mt-1 text-sm text-slate-500">
        Freshness availability and live stock are verified automatically when you place your order.
      </p>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">Please Review Your Cart</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-xl font-bold text-slate-800">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">
            Discover fresh groceries or unlock curated flash deals at up to 35% off.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/catalogue"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Browse Catalogue
            </Link>
            <Link
              to="/offers"
              className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100"
            >
              View Flash Deals
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const effective = item.expiryMeta?.effectivePrice ?? item.price;
              const hasDiscount = effective < item.price;

              return (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-20 w-20 rounded-xl object-cover border border-slate-100"
                    />
                    <div>
                      <Link
                        to={`/products/${item._id}`}
                        className="font-bold text-slate-900 hover:text-emerald-700"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <ExpiryBadge expiryMeta={item.expiryMeta} />
                        <span className="text-xs text-slate-500">Stock: {item.stock}</span>
                      </div>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-sm font-extrabold text-emerald-700">
                          &#8377;{effective.toFixed(2)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-slate-400 line-through">
                            &#8377;{item.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-xl border border-slate-300">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="p-2 text-slate-600 hover:text-slate-900"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-[34px] text-center text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="min-w-[72px] text-right font-extrabold text-slate-900">
                      &#8377;{(effective * item.quantity).toFixed(2)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout Summary */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Original Value</span>
                <span>&#8377;{originalTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-emerald-700">
                <span>Flash Deal Savings</span>
                <span>-&#8377;{totalSavings.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
                <span>Total</span>
                <span>&#8377;{subtotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleCheckout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting
                ? "Confirming Order..."
                : isAuthenticated
                ? "Confirm & Place Order"
                : "Sign In to Checkout"}
              <ArrowRight className="h-4 w-4" />
            </button>

            {!isAuthenticated && (
              <p className="mt-3 text-center text-xs text-slate-500">
                You&apos;ll be redirected to sign in and returned right back to your cart.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
