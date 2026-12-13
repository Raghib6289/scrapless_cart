import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const INITIAL_PRODUCT_FORM = {
  name: '',
  category: 'Dairy & Ghee',
  unit: '500g Pack',
  price: '',
  offerPrice: '',
  stock: '',
  expiryDate: '',
  description: '',
  image: ''
};

export default function AdminPage() {
  const { user } = useAuth();
  const { showToast } = useCart();
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [thresholdDays, setThresholdDays] = useState(3);
  const [form, setForm] = useState(INITIAL_PRODUCT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInventory = () => {
    setLoading(true);
    axiosClient
      .get('/admin/inventory')
      .then((res) => {
        setProducts(res.data.products || []);
        setSummary(res.data.summary || null);
        setThresholdDays(res.data.config?.nearExpiryThresholdDays || 3);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load admin inventory.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadInventory();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="panel-card" style={{ textAlign: 'center', padding: '2rem' }}>
          <h2>Administrator Access Required</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem' }}>
            Sign in with an Admin account to manage products, stock, and near-expiry thresholds.
          </p>
          <Link to="/login" className="btn btn-primary">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleSaveThreshold = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.put('/admin/settings', { nearExpiryThresholdDays: Number(thresholdDays) });
      showToast(`Near-expiry threshold updated to ${thresholdDays} day(s)`);
      loadInventory();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update threshold');
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await axiosClient.put(`/admin/products/${editingId}`, form);
        showToast('Product updated');
      } else {
        await axiosClient.post('/admin/products', form);
        showToast('Product added to inventory');
      }
      setForm(INITIAL_PRODUCT_FORM);
      setEditingId(null);
      loadInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save product');
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      category: p.category,
      unit: p.unit || '',
      price: String(p.price),
      offerPrice: p.offerPrice !== null && p.offerPrice !== undefined ? String(p.offerPrice) : '',
      stock: String(p.stock),
      expiryDate: new Date(p.expiryDate).toISOString().slice(0, 10),
      description: p.description || '',
      image: p.image || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from inventory?`)) return;
    try {
      await axiosClient.delete(`/admin/products/${id}`);
      showToast(`Deleted ${name}`);
      loadInventory();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete product');
    }
  };

  return (
    <div className="container">
      <div className="section-head">
        <div>
          <h2>Admin Dashboard &amp; Expiry Inventory Control</h2>
          <p>
            Manage products, stock counts, offer pricing, and the deterministic near-expiry threshold.
          </p>
        </div>
      </div>

      {summary && (
        <div className="kpi-grid">
          <div className="kpi-card">
            <span>Total Products</span>
            <strong>{summary.totalProducts}</strong>
          </div>
          <div className="kpi-card">
            <span>Near-Expiry (&le;{thresholdDays}d)</span>
            <strong style={{ color: 'var(--accent)' }}>{summary.nearExpiryCount}</strong>
          </div>
          <div className="kpi-card">
            <span>Expired (Blocked)</span>
            <strong style={{ color: 'var(--danger)' }}>{summary.expiredCount}</strong>
          </div>
          <div className="kpi-card">
            <span>Out of Stock</span>
            <strong>{summary.outOfStockCount}</strong>
          </div>
          <div className="kpi-card">
            <span>Total Orders</span>
            <strong style={{ color: 'var(--primary)' }}>{summary.totalOrders}</strong>
          </div>
        </div>
      )}

      <div className="panel-card">
        <h3 style={{ marginBottom: '0.75rem', color: 'var(--navy)' }}>
          Configurable Near-Expiry Threshold
        </h3>
        <form
          onSubmit={handleSaveThreshold}
          style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}
        >
          <label htmlFor="thresholdInput" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            Classify in-stock items as NEAR_EXPIRY when remaining days &le;
          </label>
          <input
            id="thresholdInput"
            type="number"
            min="1"
            max="30"
            className="form-input"
            style={{ width: '90px' }}
            value={thresholdDays}
            onChange={(e) => setThresholdDays(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Update Threshold
          </button>
        </form>
      </div>

      <div className="panel-card">
        <h3 style={{ marginBottom: '0.85rem', color: 'var(--navy)' }}>
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h3>
        {error && <div className="alert alert-error">{error}</div>}
        <form
          onSubmit={handleProductSubmit}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Product Name</label>
            <input
              type="text"
              className="form-input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <input
              type="text"
              className="form-input"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Unit / Pack</label>
            <input
              type="text"
              className="form-input"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>MRP Price (₹)</label>
            <input
              type="number"
              className="form-input"
              min="1"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Offer Price (₹, optional)</label>
            <input
              type="number"
              className="form-input"
              min="1"
              value={form.offerPrice}
              onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Stock Qty</label>
            <input
              type="number"
              className="form-input"
              min="0"
              required
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Expiry Date</label>
            <input
              type="date"
              className="form-input"
              required
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Image URL (optional)</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://..."
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
            <label>Description</label>
            <input
              type="text"
              className="form-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', gridColumn: '1 / -1' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Add Product'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_PRODUCT_FORM);
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="panel-card">
        <h3 style={{ marginBottom: '0.85rem', color: 'var(--navy)' }}>
          All Inventory Records (Sorted by Expiry Date)
        </h3>
        {loading ? (
          <p>Loading inventory...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price / Offer</th>
                  <th>Stock</th>
                  <th>Expiry Date</th>
                  <th>Days Left</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const statusClass =
                    p.expiryStatus === 'EXPIRED'
                      ? 'badge-expired'
                      : p.expiryStatus === 'NEAR_EXPIRY'
                        ? 'badge-near'
                        : 'badge-normal';

                  return (
                    <tr key={p._id}>
                      <td>
                        <strong>{p.name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{p.unit}</div>
                      </td>
                      <td>{p.category}</td>
                      <td>
                        ₹{p.price}
                        {p.offerPrice && p.offerPrice < p.price ? ` → ₹${p.offerPrice}` : ''}
                      </td>
                      <td>{p.stock}</td>
                      <td>{new Date(p.expiryDate).toISOString().slice(0, 10)}</td>
                      <td>{p.daysRemaining}d</td>
                      <td>
                        <span className={`status-pill ${statusClass}`}>{p.expiryStatus}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-outline" onClick={() => handleEdit(p)}>
                            Edit
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDelete(p._id, p.name)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
