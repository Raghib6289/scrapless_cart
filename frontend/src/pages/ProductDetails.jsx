import { ArrowLeft, Calendar, Check, Minus, Package, Plus, ShoppingBag, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ExpiryBadge from "../components/ExpiryBadge";
import { useCart } from "../context/CartContext";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    axiosClient
      .get(`/products/${id}`)
      .then((res) => {
        if (!cancelled) {
          setProduct(res.data?.product || null);
          setQuantity(1);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Product is unavailable or expired.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-red-200 bg-white p-10 shadow-sm">
          <h1 className="text-2xl font-extrabold text-slate-900">Product Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            to="/catalogue"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Catalogue
          </Link>
        </div>
      </div>
    );
  }

  const meta = product.expiryMeta || {};
  const hasDiscount = (meta.appliedDiscount || 0) > 0 && meta.effectivePrice < product.price;
  const sellable = Boolean(meta.isSellable);

  const handleAddToCart = () => {
    if (!sellable) return;
    addToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        to="/catalogue"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalogue
      </Link>

      <div className="mt-5 grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 md:p-8">
        <div className="relative overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full max-h-[440px] w-full object-cover"
          />
          {hasDiscount && (
            <span className="absolute left-4 top-4 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow">
              SAVE {meta.appliedDiscount}%
            </span>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              {product.category}
            </span>
            <ExpiryBadge expiryMeta={meta} />
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-slate-900">{product.name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-emerald-700">
              ${(meta.effectivePrice ?? product.price).toFixed(2)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg font-medium text-slate-400 line-through">
                  ${product.price.toFixed(2)}
                </span>
                <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                  Save ${(product.price - meta.effectivePrice).toFixed(2)} per unit
                </span>
              </>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-emerald-600" />
              <div>
                <div className="text-[11px] font-semibold uppercase text-slate-400">
                  Expiry Date (UTC)
                </div>
                <div className="text-sm font-bold text-slate-800">
                  {new Date(product.expiryDate).toISOString().slice(0, 10)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Package className="h-5 w-5 text-emerald-600" />
              <div>
                <div className="text-[11px] font-semibold uppercase text-slate-400">
                  Live Stock
                </div>
                <div className="text-sm font-bold text-slate-800">
                  {product.stock > 0 ? `${product.stock} units available` : "Out of Stock"}
                </div>
              </div>
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
              <button
                type="button"
                disabled={!sellable || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[40px] text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                disabled={!sellable || quantity >= product.stock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!sellable}
              onClick={handleAddToCart}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-sm transition ${
                !sellable
                  ? "cursor-not-allowed bg-slate-300"
                  : addedFeedback
                  ? "bg-emerald-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" />
                  Added {quantity} to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  {sellable ? "Add to Cart" : "Currently Unavailable"}
                </>
              )}
            </button>

            <Link
              to="/cart"
              className="rounded-xl border border-slate-300 px-5 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              View Cart
            </Link>
          </div>

          <div className="mt-auto pt-6">
            <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-900 border border-emerald-100">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Atomic Checkout Guarantee:</strong> Shelf-life and stock are re-verified on
                the server inside a database transaction at checkout so you never purchase expired
                or oversold goods.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
