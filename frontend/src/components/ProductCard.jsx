import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ExpiryBadge from "./ExpiryBadge";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const meta = product.expiryMeta || {};
  const hasDiscount = (meta.appliedDiscount || 0) > 0 && meta.effectivePrice < product.price;
  const sellable = Boolean(meta.isSellable);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!sellable) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product._id}`} className="relative block h-48 overflow-hidden bg-slate-100">
        <img
          src={product.imageUrl || FALLBACK_IMAGE}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow">
            -{meta.appliedDiscount}% OFF
          </span>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-slate-700 backdrop-blur">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2">
          <ExpiryBadge expiryMeta={meta} />
        </div>

        <Link
          to={`/products/${product._id}`}
          className="text-base font-bold text-slate-900 hover:text-emerald-700 line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-slate-500 line-clamp-2">{product.description}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-slate-900">
                &#8377;{(meta.effectivePrice ?? product.price).toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="text-xs font-medium text-slate-400 line-through">
                  &#8377;{product.price.toFixed(2)}
                </span>
              )}
            </div>
            <span className="text-xs font-medium text-slate-500">
              {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
            </span>
          </div>

          <button
            type="button"
            disabled={!sellable}
            onClick={handleAdd}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              !sellable
                ? "cursor-not-allowed bg-slate-100 text-slate-400"
                : added
                ? "bg-emerald-700 text-white"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                {sellable ? "Add to Cart" : "Unavailable"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
