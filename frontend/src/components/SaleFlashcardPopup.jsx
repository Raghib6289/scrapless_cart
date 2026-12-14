import { Check, ChevronLeft, ChevronRight, ShoppingBag, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ExpiryBadge from "./ExpiryBadge";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

export default function SaleFlashcardPopup({
  recommendations = [],
  open = false,
  onClose,
  userName = "",
}) {
  const { addToCart } = useCart();
  const [activeIndex, setActiveIndex] = useState(0);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [open, recommendations.length]);

  if (!open || !recommendations.length) {
    return null;
  }

  const card = recommendations[activeIndex] || recommendations[0];
  const isAdded = addedId === card._id;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + recommendations.length) % recommendations.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % recommendations.length);
  };

  const handleClaim = () => {
    addToCart(card, 1);
    setAddedId(card._id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Curated Sale Flashcard Offers"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl">
        {/* Top Banner */}
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
              <Tag className="h-4 w-4 text-amber-300" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                Today&apos;s Creative Sale Flashcard
              </p>
              <h2 className="text-base font-extrabold">
                {userName ? `Picked Fresh for ${userName.split(" ")[0]}` : "Fresh Market Offer"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/15 p-2 text-white transition hover:bg-white/25"
            aria-label="Close flashcard popup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Flashcard Body */}
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-bold text-emerald-800">
                {card.flashTag || "Peak Freshness"}
              </span>
              <ExpiryBadge expiryMeta={card.expiryMeta} />
            </div>
            <span className="rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow-sm">
              SAVE {card.expiryMeta.appliedDiscount}%
            </span>
          </div>

          <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            {card.flashHeadline || "Daily Fresh Flash"}
          </h3>

          <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-stone-50/70 p-4 sm:flex-row sm:items-center">
            <img
              src={card.imageUrl || FALLBACK_IMAGE}
              alt={card.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-28 w-full rounded-xl border border-slate-200 object-cover sm:w-28"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {card.category}
              </div>
              <Link
                to={`/products/${card._id}`}
                onClick={onClose}
                className="mt-0.5 block text-lg font-extrabold text-slate-900 hover:text-emerald-700"
              >
                {card.name}
              </Link>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-emerald-700">
                  &#8377;{card.expiryMeta.effectivePrice.toFixed(2)}
                </span>
                <span className="text-sm font-medium text-slate-400 line-through">
                  &#8377;{card.price.toFixed(2)}
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  You save &#8377;{(card.price - card.expiryMeta.effectivePrice).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-amber-50/60 p-4">
            <p className="text-sm font-semibold leading-relaxed text-emerald-950">
              &ldquo;{card.aiMessage}&rdquo;
            </p>
          </div>

          {/* Card Navigation + CTA */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {recommendations.length > 1 ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                  aria-label="Previous flashcard"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-1.5 px-1">
                  {recommendations.map((rec, idx) => (
                    <button
                      key={rec._id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIndex ? "w-5 bg-emerald-600" : "w-2 bg-slate-300"
                      }`}
                      aria-label={`Flashcard ${idx + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                  aria-label="Next flashcard"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <span className="text-xs font-medium text-slate-500">{card.stock} units ready</span>
            )}

            <div className="flex items-center gap-2">
              <Link
                to="/offers"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                All Deals
              </Link>
              <button
                type="button"
                onClick={handleClaim}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition ${
                  isAdded ? "bg-emerald-700" : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Claim Offer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
