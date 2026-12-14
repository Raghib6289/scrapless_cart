import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import ExpiryBadge from "../components/ExpiryBadge";

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "Dairy & Paneer",
  imageUrl: "",
  price: "",
  discountPercent: "0",
  stock: "10",
  expiryDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("inventory");
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({ total: 0, normal: 0, nearExpiry: 0, expired: 0, outOfStock: 0 });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [invRes, ordRes] = await Promise.all([
        axiosClient.get("/products/admin/all"),
        axiosClient.get("/orders"),
      ]);
      setProducts(invRes.data?.products || []);
      setSummary(invRes.data?.summary || {});
      setOrders(ordRes.data?.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin inventory.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      imageUrl: product.imageUrl || "",
      price: String(product.price),
      discountPercent: String(product.discountPercent || 0),
      stock: String(product.stock),
      expiryDate: new Date(product.expiryDate).toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPercent: Number(form.discountPercent || 0),
        stock: Number(form.stock),
      };

      if (editingId) {
        await axiosClient.put(`/products/${editingId}`, payload);
      } else {
        await axiosClient.post("/products", payload);
      }

      setModalOpen(false);
      await fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (product, delta) => {
    const nextStock = Math.max(0, product.stock + delta);
    try {
      await axiosClient.put(`/products/${product._id}`, { stock: nextStock });
      await fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update stock.");
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await axiosClient.delete(`/products/${id}`);
      await fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product.");
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await axiosClient.patch(`/orders/${orderId}/status`, { status });
      await fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update order status.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected Admin Route
          </div>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Admin Inventory Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Manage store products, monitor freshness tiers, and review customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* KPI Cards (Figure 8) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Total SKUs</span>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{summary.total || 0}</div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-emerald-700">
            <span>Peak Freshness</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-900">{summary.normal || 0}</div>
        </div>

        <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-amber-800">
            <span>Flash Deals</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-amber-900">
            {summary.nearExpiry || 0}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-600">
            <span>Off-Shelf Batches</span>
            <XCircle className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-800">{summary.expired || 0}</div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("inventory")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "inventory"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Inventory ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "orders"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Customer Orders ({orders.length})
        </button>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : activeTab === "inventory" ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Freshness Tier</th>
                  <th className="px-4 py-3">Batch Date</th>
                  <th className="px-4 py-3">Price / Effective</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Sales</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => {
                  const status = product.expiryMeta?.status;
                  const rowHighlight =
                    status === "EXPIRED"
                      ? "bg-slate-50/80"
                      : status === "NEAR_EXPIRY"
                      ? "bg-amber-50/40"
                      : "";

                  return (
                    <tr key={product._id} className={rowHighlight}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-10 w-10 rounded-lg object-cover border border-slate-200"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{product.name}</div>
                            <div className="text-xs text-slate-500">{product.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <ExpiryBadge expiryMeta={product.expiryMeta} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {new Date(product.expiryDate).toISOString().slice(0, 10)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">
                          {product.expiryMeta?.effectivePrice != null
                            ? `\u20B9${product.expiryMeta.effectivePrice.toFixed(2)}`
                            : "Blocked"}
                        </div>
                        <div className="text-xs text-slate-400">
                          Base &#8377;{product.price.toFixed(2)} ({product.expiryMeta?.appliedDiscount || 0}% off)
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuickStock(product, -1)}
                            className="h-6 w-6 rounded border border-slate-300 text-xs font-bold hover:bg-slate-100"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center font-bold">{product.stock}</span>
                          <button
                            type="button"
                            onClick={() => handleQuickStock(product, 1)}
                            className="h-6 w-6 rounded border border-slate-300 text-xs font-bold hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{product.salesCount}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            title="Edit product"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product._id, product.name)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{order._id}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {order.userId?.name || "Customer"}
                      </div>
                      <div className="text-xs text-slate-500">{order.userId?.email}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>{order.items.map((i) => `${i.name} (×${i.quantity})`).join(", ")}</div>
                      {order.deliveryAddress?.fullAddress && (
                        <div className="mt-1 text-[11px] text-slate-400">
                          {order.deliveryAddress.city} - {order.deliveryAddress.pincode} &middot;{" "}
                          {order.paymentMethod || "COD"}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      &#8377;{order.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order._id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="Placed">Placed</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Dairy & Paneer">Dairy &amp; Paneer</option>
                    <option value="Bakery & Breads">Bakery &amp; Breads</option>
                    <option value="Fresh Produce">Fresh Produce</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Pantry & Staples">Pantry &amp; Staples</option>
                    <option value="Indian Snacks">Indian Snacks</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Batch Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Price (&#8377;)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    value={form.discountPercent}
                    onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Image URL (optional)
                </label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Description
                </label>
                <textarea
                  rows="3"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
