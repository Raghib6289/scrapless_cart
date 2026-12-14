import { ArrowRight, Check, Layers, ShoppingBag, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ExpiryBadge from "./ExpiryBadge";
import SaleFlashcardPopup from "./SaleFlashcardPopup";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

export default function RecommendationBanner() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);
  const [popupOpen, setPopupOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const targetId = user?._id || "me";

    setLoading(true);
    axiosClient
      .get(`/recommendations/${targetId}`)
      .then((res) => {
        if (!cancelled) {
          const list = res.data?.recommendations || [];
          setRecommendations(list);

          const sessionKey = `sc_flash_popup_seen_${targetId}`;
          if (list.length > 0 && !sessionStorage.getItem(sessionKey)) {
            setPopupOpen(true);
            sessionStorage.setItem(sessionKey, "1");
          }
        }
      })
      .catch(() => {
        if (!cancelled) setRecommendations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?._id]);

  const handleAdd = (item) => {
    addToCart(item, 1);
    setAddedId(item._id);
    setTimeout(() => setAddedId(null), 1200);
  };

  if (loading) {
    return (
      <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50 p-6">
        <div className="h-6 w-60 animate-pulse rounded bg-emerald-200/60" />
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-2xl bg-white/80" />
          ))}
        </div>
      </section>
    );
  }

  if (!recommendations.length) {
    return null;
  }

  return (
    <>
      <SaleFlashcardPopup
        recommendations={recommendations}
        open={popupOpen}
        onClose={() => setPopupOpen(false)}
        userName={user?.name || ""}
      />

      <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/80 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">
              <Tag className="h-3.5 w-3.5 text-emerald-700" />
              Today&apos;s Curated Flashcards
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Fresh Sale Flashcards{user?.name ? ` for ${user.name.split(" ")[0]}` : ""}
            </h2>
            <p className="text-sm text-slate-600">
              Handpicked Indian kitchen favorites paired with today&apos;s best savings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPopupOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              <Layers className="h-4 w-4" />
              Open Flashcard Popup
            </button>
            <Link
              to="/offers"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              View All Flash Deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {recommendations.map((item) => {
            const isAdded = addedId === item._id;
            return (
              <article
                key={item._id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                      {item.flashTag || "Peak Freshness"}
                    </span>
                    <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
                      Save {item.expiryMeta.appliedDiscount}%
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-extrabold text-slate-900">
                    {item.flashHeadline || "Daily Fresh Flash"}
                  </h3>

                  <div className="mt-3 flex items-center gap-3.5">
                    <Link to={`/products/${item._id}`} className="shrink-0">
                      <img
                        src={item.imageUrl || FALLBACK_IMAGE}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-[72px] w-[72px] rounded-xl border border-slate-100 object-cover transition group-hover:scale-105"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        to={`/products/${item._id}`}
                        className="block truncate font-bold text-slate-900 hover:text-emerald-700"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1">
                        <ExpiryBadge expiryMeta={item.expiryMeta} />
                      </div>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-lg font-extrabold text-emerald-700">
                          &#8377;{item.expiryMeta.effectivePrice.toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          &#8377;{item.price.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 rounded-xl border border-emerald-100 bg-gradient-to-r from-emerald-50/80 to-teal-50/50 p-3.5 text-xs text-emerald-950">
                    <p className="font-medium leading-relaxed">{item.aiMessage}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-500">
                    {item.stock} fresh units ready
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition ${
                      isAdded ? "bg-emerald-700" : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Added
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Claim Deal
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
