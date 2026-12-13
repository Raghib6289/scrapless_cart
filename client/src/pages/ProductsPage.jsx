import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [nearExpiryOnly, setNearExpiryOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (search.trim()) params.set('search', search.trim());
    if (sort) params.set('sort', sort);
    if (nearExpiryOnly) params.set('nearExpiryOnly', 'true');

    axiosClient
      .get(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.data.products || []);
        if (res.data.categories) setCategories(res.data.categories);
      })
      .catch((err) => console.error('Products fetch error:', err))
      .finally(() => setLoading(false));
  }, [selectedCategory, search, sort, nearExpiryOnly]);

  return (
    <div className="container">
      <div className="section-head">
        <div>
          <h2>Product Catalogue</h2>
          <p>
            Expired products are automatically filtered out by backend rules. Only valid in-period items are shown.
          </p>
        </div>
      </div>

      <div className="controls-bar">
        <div className="search-input-wrap">
          <input
            type="text"
            className="form-input"
            placeholder="Search basmati rice, paneer, dal, spices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={nearExpiryOnly}
            onChange={(e) => setNearExpiryOnly(e.target.checked)}
          />
          Near-Expiry Deals Only
        </label>

        <div style={{ minWidth: '200px' }}>
          <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured / Smart Priority</option>
            <option value="expiry-soon">Expiring Soonest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>

        <div className="categories" style={{ width: '100%' }}>
          <button
            className={`cat-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              className={`cat-btn ${selectedCategory === cat.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading products...</p>
      ) : products.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3>No matching products found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>
            Try adjusting your category filter or search term.
          </p>
        </div>
      ) : (
        <section className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onAddToCart={addToCart} />
          ))}
        </section>
      )}
    </div>
  );
}
