import { ArrowRight, Search, Tag, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ProductCard from "../components/ProductCard";
import RecommendationBanner from "../components/RecommendationBanner";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    axiosClient
      .get("/products?sort=expiry")
      .then((res) => {
        if (!cancelled) {
          setProducts(res.data?.products || []);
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

  const trimmedSearch = searchTerm.trim().toLowerCase();
  const filteredProducts = useMemo(() => {
    if (!trimmedSearch) return products.slice(0, 12);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmedSearch) ||
        p.description.toLowerCase().includes(trimmedSearch) ||
        p.category.toLowerCase().includes(trimmedSearch)
    );
  }, [products, trimmedSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (trimmedSearch) {
      navigate(`/catalogue?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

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

      {/* Top Product Search Bar */}
      <section>
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20"
        >
          <Search className="ml-2.5 h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search paneer, basmati rice, bhujia, masala chai, snacks..."
            className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            Search
          </button>
        </form>
      </section>

      {/* Show instant search results at top while searching; otherwise show Flashcards + Picks */}
      {!trimmedSearch && <RecommendationBanner />}

      {/* Storefront Preview / Search Results Grid */}
      <section>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {trimmedSearch
                ? `Search Results for "${searchTerm.trim()}" (${filteredProducts.length})`
                : "Fresh Market Picks"}
            </h2>
            <p className="text-xs text-slate-500">
              {trimmedSearch
                ? "Showing matching Indian groceries and snacks in stock."
                : "Handpicked Indian groceries verified for quality and ready to order."}
            </p>
          </div>
          <Link
            to={
              trimmedSearch
                ? `/catalogue?search=${encodeURIComponent(searchTerm.trim())}`
                : "/catalogue"
            }
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {trimmedSearch ? "Open in Catalogue" : "Full Catalogue"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-800">
              No products found matching &ldquo;{searchTerm.trim()}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
