import { Clock, Cpu, ShoppingBag, Sparkles, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ExpiryBadge from "../components/ExpiryBadge";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function ScoreBar({ label, weight, value, colorClass }) {
  const pct = Math.round((value || 0) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-slate-600">
        <span>
          {label} <span className="text-slate-400">({weight})</span>
        </span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function NearExpiryOffers() {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [recommendations, setRecommendations] = useState([]);
  const [allDeals, setAllDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const targetId = user?._id || "guest";

    setLoading(true);
    Promise.all([
      axiosClient.get(`/recommendations/${targetId}`),
      axiosClient.get("/products?status=NEAR_EXPIRY&sort=expiry"),
    ])
      .then(([recRes, prodRes]) => {
        if (!cancelled) {
          setRecommendations(recRes.data?.recommendations || []);
          setAllDeals(prodRes.data?.products || []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRecommendations([]);
          setAllDeals([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?._id]);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Explainer Header (Figure 7) */}
      <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-6 sm:p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
          <Cpu className="h-3.5 w-3.5" />
          Deterministic Expiry + Weighted AI Engine
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
          Near-Expiry Countdown &amp; AI Recommendations
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Every near-expiry item (0–3 days remaining in UTC) receives an automatic minimum 20%
          discount. Candidates are ranked deterministically in backend code before Gemini AI writes
          concise promotional guidance.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-amber-600">40% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Expiry Closeness</div>
            <div className="text-xs text-slate-500">1 - (daysRemaining / 4)</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-emerald-600">30% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Purchase History</div>
            <div className="text-xs text-slate-500">1.0 if category ordered, else 0.2</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-blue-600">20% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Popularity</div>
            <div className="text-xs text-slate-500">salesCount / maxSalesCount</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-purple-600">10% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Discount Depth</div>
            <div className="text-xs text-slate-500">appliedDiscount / 100</div>
          </div>
        </div>
      </section>

      {/* Top 3 Weighted Picks */}
      <section>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-600" />
          <h2 className="text-2xl font-extrabold text-slate-900">
            Top 3 Personalized Recommendations
          </h2>
        </div>

        {loading ? (
          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-3xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            {recommendations.map((item, idx) => (
              <div
                key={item._id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                      Rank #{idx + 1} · Score {(item.totalScore * 100).toFixed(1)}
                    </span>
                    <ExpiryBadge expiryMeta={item.expiryMeta} />
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-20 w-20 rounded-2xl object-cover border border-slate-100"
                    />
                    <div>
                      <Link
                        to={`/products/${item._id}`}
                        className="text-lg font-extrabold text-slate-900 hover:text-emerald-700"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs font-medium text-slate-500">{item.category}</p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-emerald-700">
                          ${item.expiryMeta.effectivePrice.toFixed(2)}
                        </span>
                        <span className="text-sm text-slate-400 line-through">
                          ${item.price.toFixed(2)}
                        </span>
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-amber-800">
                          -{item.expiryMeta.appliedDiscount}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Recommendation Copy
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] uppercase text-emerald-700">
                        {item.messageSource}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-emerald-950">{item.aiMessage}</p>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    <ScoreBar
                      label="Expiry Closeness"
                      weight="40%"
                      value={item.scoreBreakdown?.expiryScore}
                      colorClass="bg-amber-500"
                    />
                    <ScoreBar
                      label={
                        item.scoreBreakdown?.historyMatched
                          ? "Purchase History (Matched!)"
                          : "Purchase History (Baseline)"
                      }
                      weight="30%"
                      value={item.scoreBreakdown?.historyScore}
                      colorClass="bg-emerald-500"
                    />
                    <ScoreBar
                      label="Popularity"
                      weight="20%"
                      value={item.scoreBreakdown?.popularityScore}
                      colorClass="bg-blue-500"
                    />
                    <ScoreBar
                      label="Discount"
                      weight="10%"
                      value={item.scoreBreakdown?.discountScore}
                      colorClass="bg-purple-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(item, 1)}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add Deal to Cart ({item.stock} left)
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* All Near-Expiry Deals */}
      {allDeals.length > 0 && (
        <section>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-600" />
            <h2 className="text-xl font-extrabold text-slate-900">
              All Active Near-Expiry Items ({allDeals.length})
            </h2>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Countdown</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allDeals.map((deal) => (
                    <tr key={deal._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <Link to={`/products/${deal._id}`} className="hover:text-emerald-700">
                          {deal.name}
                        </Link>
                        <div className="text-xs font-normal text-slate-500">{deal.category}</div>
                      </td>
                      <td className="px-4 py-3">
                        <ExpiryBadge expiryMeta={deal.expiryMeta} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-emerald-700">
                          ${deal.expiryMeta.effectivePrice.toFixed(2)}
                        </span>{" "}
                        <span className="text-xs text-slate-400 line-through">
                          ${deal.price.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{deal.stock}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => addToCart(deal, 1)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Add
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
