import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ExpiryBadge from "../components/ExpiryBadge";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const ADDRESS_STORAGE_KEY = "sc_delivery_address";

function loadSavedAddress() {
  try {
    const raw = localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (!raw) return { fullAddress: "", city: "", pincode: "", landmark: "" };
    const parsed = JSON.parse(raw);
    return {
      fullAddress: parsed.fullAddress || "",
      city: parsed.city || "",
      pincode: parsed.pincode || "",
      landmark: parsed.landmark || "",
    };
  } catch {
    return { fullAddress: "", city: "", pincode: "", landmark: "" };
  }
}

export default function Cart() {
  const { items, updateQuantity, removeFromCart, clearCart, subtotal, originalTotal, totalSavings } =
    useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState(loadSavedAddress);
  const [paymentMethod] = useState("COD");
  const [upiNotice, setUpiNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const updateField = (field, value) => {
    setAddress((prev) => {
      const next = { ...prev, [field]: value };
      localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleCheckout = async (e) => {
    e?.preventDefault?.();
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    const trimmedAddress = address.fullAddress.trim();
    const trimmedCity = address.city.trim();
    const trimmedPincode = address.pincode.trim();
    const trimmedLandmark = address.landmark.trim();

    if (trimmedAddress.length < 5) {
      setError("Please add your full delivery address (house/flat no. & street) before confirming.");
      return;
    }
    if (trimmedCity.length < 2) {
      setError("Please enter your delivery city before confirming.");
      return;
    }
    if (!/^\d{6}$/.test(trimmedPincode)) {
      setError("Please enter a valid 6-digit PIN code.");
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
        paymentMethod,
        deliveryAddress: {
          fullAddress: trimmedAddress,
          city: trimmedCity,
          pincode: trimmedPincode,
          landmark: trimmedLandmark,
        },
      };

      const { data } = await axiosClient.post("/orders", payload);
      setPlacedOrder(data.order);
      clearCart();
    } catch (err) {
      setError(
        err.response?.data?.message || "Checkout could not be completed. Please review your details."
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

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
            <div className="space-y-2 text-sm">
              {placedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span className="text-slate-700">
                    {item.name} &times; {item.quantity}
                  </span>
                  <span className="font-semibold text-slate-900">
                    &#8377;{(item.unitPricePaid * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 font-extrabold text-slate-900">
              <span>Total Payable (Cash on Delivery)</span>
              <span className="text-emerald-700">&#8377;{placedOrder.totalAmount.toFixed(2)}</span>
            </div>

            {placedOrder.deliveryAddress?.fullAddress && (
              <div className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600">
                <div className="font-bold uppercase tracking-wide text-slate-500">
                  Delivering To
                </div>
                <p className="mt-1 font-medium text-slate-800">
                  {placedOrder.deliveryAddress.fullAddress}, {placedOrder.deliveryAddress.city} -{" "}
                  {placedOrder.deliveryAddress.pincode}
                  {placedOrder.deliveryAddress.landmark
                    ? ` (${placedOrder.deliveryAddress.landmark})`
                    : ""}
                </p>
              </div>
            )}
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
        Add your delivery location and select a payment option to confirm your order.
      </p>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">Please Check Your Order Details</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-xl font-bold text-slate-800">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">
            Discover fresh groceries or unlock curated flash deals at up to 30% off.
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
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-3">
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
                      className="h-20 w-20 rounded-xl border border-slate-100 object-cover"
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

          {/* Delivery Location + Payment + Order Summary */}
          <form onSubmit={handleCheckout} className="space-y-4 lg:col-span-2">
            {/* Delivery Location */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-600" />
                <h2 className="text-base font-extrabold text-slate-900">Delivery Location</h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Required before confirming your order.
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                    House / Flat &amp; Street Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address.fullAddress}
                    onChange={(e) => updateField("fullAddress", e.target.value)}
                    placeholder="e.g. Flat 204, Green Park Residency, MG Road"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={address.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      placeholder="e.g. Bengaluru"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      pattern="\d{6}"
                      value={address.pincode}
                      onChange={(e) => updateField("pincode", e.target.value.replace(/\D/g, ""))}
                      placeholder="6-digit PIN"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={address.landmark}
                    onChange={(e) => updateField("landmark", e.target.value)}
                    placeholder="e.g. Near Metro Gate 2"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            </div>

            {/* Standard Payment Options */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900">Payment Method</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose how you would like to pay for this order.
              </p>

              <div className="mt-3.5 space-y-2.5">
                {/* Cash on Delivery */}
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-emerald-600 bg-emerald-50/50 p-3.5">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setUpiNotice(false)}
                    className="mt-1 h-4 w-4 accent-emerald-600"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <Banknote className="h-4 w-4 text-emerald-600" />
                        Cash on Delivery (COD)
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        Available
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Pay in cash when your fresh groceries arrive at your doorstep.
                    </p>
                  </div>
                </label>

                {/* UPI (Currently Unavailable) */}
                <button
                  type="button"
                  onClick={() => setUpiNotice(true)}
                  className="flex w-full cursor-not-allowed items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-left opacity-80"
                  aria-disabled="true"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    disabled
                    checked={false}
                    className="mt-1 h-4 w-4"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600">
                        <Smartphone className="h-4 w-4 text-slate-400" />
                        UPI (GPay / PhonePe / Paytm)
                      </span>
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                        Unavailable
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      UPI service is currently unavailable. Please use Cash on Delivery.
                    </p>
                  </div>
                </button>

                {upiNotice && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                    Online UPI payments are temporarily down. Cash on Delivery is active and ready.
                  </p>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900">Order Summary</h2>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Original Value</span>
                  <span>&#8377;{originalTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-emerald-700">
                  <span>Flash Deal Savings</span>
                  <span>-&#8377;{totalSavings.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Payment Mode</span>
                  <span className="font-semibold text-slate-800">Cash on Delivery</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span>&#8377;{subtotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? "Confirming Order..." : "Confirm Order (Cash on Delivery)"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
