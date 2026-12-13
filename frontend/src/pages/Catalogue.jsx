import { Filter, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ProductCard from "../components/ProductCard";

export default function Catalogue() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "ALL");
  const [sort, setSort] = useState(searchParams.get("sort") || "expiry");
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const nextParams = {};
    if (category !== "All") nextParams.category = category;
    if (statusFilter !== "ALL") nextParams.status = statusFilter;
    if (sort !== "expiry") nextParams.sort = sort;
    if (search.trim()) nextParams.search = search.trim();
    setSearchParams(nextParams, { replace: true });
  }, [category, statusFilter, sort, search, setSearchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    axiosClient
      .get("/products", {
        params: {
          category,
          status: statusFilter,
          sort,
          search: search.trim() || undefined,
        },
      })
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
  }, [category, statusFilter, sort, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Storefront Catalogue</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse verified in-date groceries. Near-expiry deals are automatically discounted.
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 border border-emerald-200">
          Showing {products.length} sellable items (expired items hidden)
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search yogurt, sourdough, olive oil..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center gap-2 md:col-span-4">
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="ALL">All Freshness Tiers</option>
              <option value="NEAR_EXPIRY">Near-Expiry Flash Deals</option>
              <option value="NORMAL">Normal Shelf-Life</option>
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="expiry">Sort: Soonest Expiry</option>
              <option value="discount">Sort: Highest Discount</option>
              <option value="price_asc">Sort: Price Low to High</option>
              <option value="price_desc">Sort: Price High to Low</option>
              <option value="popular">Sort: Most Popular</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">No matching products found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setStatusFilter("ALL");
              setSearch("");
            }}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
