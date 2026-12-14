import { ArrowRight, Tag } from "lucide-react";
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
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      {/* Compact 2-Liner Storefront Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 px-6 py-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            Fresh Indian Groceries &amp; Daily Flash Savings
          </h1>
          <p className="mt-1 text-sm text-emerald-100">
            Farm-fresh produce, dairy, staples, and desi snacks picked daily at best &#8377; prices.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50"
          >
            Browse Catalogue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/offers"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20"
          >
            <Tag className="h-3.5 w-3.5 text-amber-300" />
            {flashDealsCount} Flash Deals
          </Link>
        </div>
      </section>

      {/* Creative Sale Flashcards */}
      <RecommendationBanner />

      {/* Category Quick Links */}
      {categories.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Shop by Aisle</h2>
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
                className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700"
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
            <h2 className="text-xl font-extrabold text-slate-900">Fresh Market Picks</h2>
            <p className="text-xs text-slate-500">
              Handpicked Indian groceries verified for quality and ready to order.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Full Catalogue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 12).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
