import { Check, Leaf, ShoppingBag, Tag, TrendingUp } from "lucide-react";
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
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const targetId = user?._id || "me";

    setLoading(true);
    Promise.all([
      axiosClient.get(`/recommendations/${targetId}`),
      axiosClient.get("/products?status=NEAR_EXPIRY&sort=discount"),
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

  const handleAdd = (item) => {
    addToCart(item, 1);
    setAddedId(item._id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Header */}
      <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-amber-50/70 p-6 shadow-sm sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
          <Leaf className="h-3.5 w-3.5" />
          Curated Freshness &amp; Savings
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
          Daily Flash Deals &amp; Sale Flashcards
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Every flash pick highlights peak-fresh items with at least 20% instant savings, ranked
          for you by freshness priority, your shopping preferences, customer popularity, and deal
          value.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-emerald-600">40% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Daily Harvest Priority</div>
            <div className="text-xs text-slate-500">Top seasonal &amp; fresh batch selection</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-teal-600">30% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Taste &amp; Order Match</div>
            <div className="text-xs text-slate-500">Tailored to your favorite categories</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-blue-600">20% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Shopper Popularity</div>
            <div className="text-xs text-slate-500">Community favorites &amp; repeat orders</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase text-amber-600">10% Weight</div>
            <div className="mt-1 font-bold text-slate-900">Discount Depth</div>
            <div className="text-xs text-slate-500">Instant 20%+ savings unlocked</div>
          </div>
        </div>
      </section>

      {/* Top 3 Creative Sale Flashcards */}
      <section>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-600" />
          <h2 className="text-2xl font-extrabold text-slate-900">
            Top 3 Personalized Sale Flashcards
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
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                      #{idx + 1} · {item.flashTag || "Peak Freshness"}
                    </span>
                    <ExpiryBadge expiryMeta={item.expiryMeta} />
                  </div>

                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                    {item.flashHeadline || "Daily Fresh Flash"}
                  </h3>

                  <div className="mt-3 flex items-center gap-4">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-20 w-20 rounded-2xl border border-slate-100 object-cover"
                    />
                    <div>
                      <Link
                        to={`/products/${item._id}`}
                        className="text-base font-extrabold text-slate-900 hover:text-emerald-700"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs font-medium text-slate-500">{item.category}</p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-emerald-700">
                          &#8377;{item.expiryMeta.effectivePrice.toFixed(2)}
                        </span>
                        <span className="text-sm text-slate-400 line-through">
                          &#8377;{item.price.toFixed(2)}
                        </span>
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-amber-800">
                          -{item.expiryMeta.appliedDiscount}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                      Freshness Highlight
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-emerald-950">
                      {item.aiMessage}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    <ScoreBar
                      label="Harvest Priority"
                      weight="40%"
                      value={item.scoreBreakdown?.expiryScore}
                      colorClass="bg-emerald-500"
                    />
                    <ScoreBar
                      label={
                        item.scoreBreakdown?.historyMatched
                          ? "Your Preferences (Matched)"
                          : "Preference Match"
                      }
                      weight="30%"
                      value={item.scoreBreakdown?.historyScore}
                      colorClass="bg-teal-500"
                    />
                    <ScoreBar
                      label="Popularity"
                      weight="20%"
                      value={item.scoreBreakdown?.popularityScore}
                      colorClass="bg-blue-500"
                    />
                    <ScoreBar
                      label="Savings Value"
                      weight="10%"
                      value={item.scoreBreakdown?.discountScore}
                      colorClass="bg-amber-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(item)}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                >
                  {addedId === item._id ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Add Deal to Cart ({item.stock} ready)
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* All Active Flash Deals */}
      {allDeals.length > 0 && (
        <section>
          <div className="flex items-center gap-2">
            <Tag className="h-5 w-5 text-amber-600" />
            <h2 className="text-xl font-extrabold text-slate-900">
              All Active Flash Picks ({allDeals.length})
            </h2>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Freshness</th>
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
                          &#8377;{deal.expiryMeta.effectivePrice.toFixed(2)}
                        </span>{" "}
                        <span className="text-xs text-slate-400 line-through">
                          &#8377;{deal.price.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{deal.stock}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleAdd(deal)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          {addedId === deal._id ? "Added" : "Add"}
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
