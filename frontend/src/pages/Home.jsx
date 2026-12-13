import { ArrowRight, Leaf, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ProductCard from "../components/ProductCard";
import RecommendationBanner from "../components/RecommendationBanner";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    axiosClient
      .get("/products?sort=expiry")
      .then((res) => {
        if (!cancelled) {
          setProducts(res.data?.products || []);
          setCategories(res.data?.categories || []);
        }
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const nearExpiryCount = products.filter((p) => p.expiryMeta?.status === "NEAR_EXPIRY").length;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Hero Banner (Figure 4) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-800 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-100 backdrop-blur">
            <Leaf className="h-3.5 w-3.5" />
            Smart Shelf-Life E-Commerce
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Fresh Groceries. Zero Waste. Automatic Flash Savings.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-emerald-100 sm:text-lg">
            SCRAPLESS-CART tracks UTC shelf-life deterministically, blocks expired items before
            checkout, and uses Gemini AI to highlight the best near-expiry deals tailored to your
            kitchen.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900 shadow transition hover:bg-emerald-50"
            >
              Browse Catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/offers"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              Explore {nearExpiryCount} Flash Deals
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:mt-10">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <TrendingDown className="h-5 w-5 text-amber-300" />
            <div className="mt-2 text-sm font-bold">Min 20% Near-Expiry Off</div>
            <div className="text-xs text-emerald-100">
              Auto-discounted when within 3 days of expiry.
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <ShieldCheck className="h-5 w-5 text-emerald-300" />
            <div className="mt-2 text-sm font-bold">100% Expiry Safety Gate</div>
            <div className="text-xs text-emerald-100">
              Expired stock is hidden & blocked at checkout.
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <Sparkles className="h-5 w-5 text-amber-300" />
            <div className="mt-2 text-sm font-bold">Weighted AI Ranking</div>
            <div className="text-xs text-emerald-100">
              40% urgency · 30% history · 20% popularity · 10% discount.
            </div>
          </div>
        </div>
      </section>

      {/* Zero-Waste Flash Deals Strip */}
      <RecommendationBanner />

      {/* Category Quick Links */}
      {categories.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">Shop by Category</h2>
            <Link
              to="/catalogue"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all →
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat}
                to={`/catalogue?category=${encodeURIComponent(cat)}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700"
              >
                {cat}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Storefront Preview Grid */}
      <section>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Fresh & Rescue Picks</h2>
            <p className="text-sm text-slate-500">
              All expired items are automatically excluded from customer listings.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Full Catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
