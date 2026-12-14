import { ArrowRight, Leaf, ShieldCheck, Tag, TrendingDown } from "lucide-react";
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

  const flashDealsCount = products.filter((p) => p.expiryMeta?.isFlashDeal).length;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-800 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-100 backdrop-blur">
            <Leaf className="h-3.5 w-3.5" />
            Fresh Neighborhood Market
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Peak Freshness. Everyday Craft. Curated Flash Savings.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-emerald-100 sm:text-lg">
            Discover farm-fresh vegetables, Amul dairy, staples, and authentic Indian snacks curated
            daily for your kitchen with effortless checkout and personalized sale flashcards.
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
              <Tag className="h-4 w-4 text-amber-300" />
              Explore {flashDealsCount} Flash Deals
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:mt-10">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <TrendingDown className="h-5 w-5 text-amber-300" />
            <div className="mt-2 text-sm font-bold">20%+ Daily Flash Savings</div>
            <div className="text-xs text-emerald-100">
              Automatic neighborhood discounts on today&apos;s freshest picks.
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <ShieldCheck className="h-5 w-5 text-emerald-300" />
            <div className="mt-2 text-sm font-bold">100% Freshness Verified</div>
            <div className="text-xs text-emerald-100">
              Every item is checked for peak quality and live stock at checkout.
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <Tag className="h-5 w-5 text-amber-300" />
            <div className="mt-2 text-sm font-bold">Tailored Sale Flashcards</div>
            <div className="text-xs text-emerald-100">
              Personalized highlights matched to your favorite aisles and orders.
            </div>
          </div>
        </div>
      </section>

      {/* Creative Sale Flashcards */}
      <RecommendationBanner />

      {/* Category Quick Links */}
      {categories.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">Shop by Aisle</h2>
            <Link
              to="/catalogue"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all &rarr;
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
            <h2 className="text-2xl font-extrabold text-slate-900">Fresh Market Picks</h2>
            <p className="text-sm text-slate-500">
              Handpicked groceries verified for quality and ready for immediate delivery.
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
            {products.slice(0, 12).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
