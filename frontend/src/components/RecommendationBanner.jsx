import { ArrowRight, Sparkles, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ExpiryBadge from "./ExpiryBadge";

export default function RecommendationBanner() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const targetId = user?._id || "guest";

    setLoading(true);
    axiosClient
      .get(`/recommendations/${targetId}`)
      .then((res) => {
        if (!cancelled) {
          setRecommendations(res.data?.recommendations || []);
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

  if (loading) {
    return (
      <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50 to-emerald-50 p-6">
        <div className="h-6 w-60 animate-pulse rounded bg-amber-200/60" />
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      </section>
    );
  }

  if (!recommendations.length) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50/70 to-emerald-50 p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-800">
            <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
            Zero-Waste Flash Deals
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            AI-Personalized Near-Expiry Picks{user ? ` for ${user.name.split(" ")[0]}` : ""}
          </h2>
          <p className="text-sm text-slate-600">
            Ranked deterministically by expiry urgency, your purchase history, popularity, and discount.
          </p>
        </div>

        <Link
          to="/offers"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          View Scoring Breakdown
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {recommendations.map((item) => (
          <div
            key={item._id}
            className="flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-4 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <ExpiryBadge expiryMeta={item.expiryMeta} />
                <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                  -{item.expiryMeta.appliedDiscount}%
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover border border-slate-100"
                />
                <div className="min-w-0">
                  <Link
                    to={`/products/${item._id}`}
                    className="block truncate font-bold text-slate-900 hover:text-emerald-700"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">{item.category}</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-base font-extrabold text-emerald-700">
                      ${item.expiryMeta.effectivePrice.toFixed(2)}
                    </span>
                    <span className="text-xs text-slate-400 line-through">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-emerald-50/80 p-3 text-xs text-emerald-950 border border-emerald-100">
                <div className="mb-1 flex items-center gap-1 font-semibold text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Smart Recommendation
                </div>
                <p className="leading-relaxed">{item.aiMessage}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Score: {(item.totalScore * 100).toFixed(0)}/100 · {item.stock} left
              </span>
              <button
                type="button"
                onClick={() => addToCart(item, 1)}
                className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                Rescue Deal
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
