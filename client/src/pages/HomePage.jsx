import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [thresholdDays, setThresholdDays] = useState(3);
  const [aiMode, setAiMode] = useState('deterministic-fallback');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = user?.id || 'guest';
    Promise.all([
      axiosClient.get('/products'),
      axiosClient.get(`/recommendations/${userId}`)
    ])
      .then(([prodRes, recRes]) => {
        setProducts(prodRes.data.products || []);
        setThresholdDays(prodRes.data.thresholdDays || 3);
        setRecommendations(recRes.data.recommendations || []);
        setAiMode(recRes.data.aiMode || 'deterministic-fallback');
      })
      .catch((err) => console.error('Home load error:', err))
      .finally(() => setLoading(false));
  }, [user]);

  const nearExpiryCount = products.filter((p) => p.expiryStatus === 'NEAR_EXPIRY').length;
  const featuredProducts = products.slice(0, 8);

  return (
    <div className="container">
      <section className="hero">
        <div>
          <span className="hero-tag">Expiry-Aware Smart Grocery Store</span>
          <h1>Shop Fresh Groceries &amp; Rescue Near-Expiry Inventory</h1>
          <p>
            SCRAPLESS-CART combines online shopping with deterministic shelf-life tracking
            and AI-assisted promotional recommendations—reducing food waste while passing
            instant savings to shoppers.
          </p>
          <div className="hero-actions">
            <Link to="/recommendations" className="btn btn-primary">
              Explore Near-Expiry Deals ({nearExpiryCount})
            </Link>
            <Link
              to="/products"
              className="btn btn-outline"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
            >
              Browse Full Catalogue
            </Link>
          </div>
        </div>

        <div className="hero-stats">
          <div className="hero-stat-item">
            <strong>{products.length}</strong>
            <span>Active Safe Products</span>
          </div>
          <div className="hero-stat-item">
            <strong>{nearExpiryCount}</strong>
            <span>Near-Expiry Deals (&le;{thresholdDays}d)</span>
          </div>
          <div className="hero-stat-item">
            <strong>100%</strong>
            <span>Expired Items Excluded</span>
          </div>
          <div className="hero-stat-item">
            <strong>40/30/20/10</strong>
            <span>Weighted Smart Ranking</span>
          </div>
        </div>
      </section>

      <div className="section-head">
        <div>
          <h2>Personalized Near-Expiry Recommendations</h2>
          <p>
            Filtered deterministically by backend rules (&le; {thresholdDays} days remaining, in stock) &bull; Wording:{' '}
            <strong>{aiMode === 'gemini-enabled' ? 'Gemini AI' : 'Smart Fallback'}</strong>
          </p>
        </div>
        <Link to="/recommendations" className="btn btn-outline">
          View All Deals &amp; Score Breakdown
        </Link>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading recommendations...</p>
      ) : recommendations.length === 0 ? (
        <div className="panel-card">
          No near-expiry promotions currently match the {thresholdDays}-day threshold.
        </div>
      ) : (
        <div className="rec-grid">
          {recommendations.slice(0, 3).map((rec) => {
            const p = rec.product;
            return (
              <div className="rec-card" key={p._id}>
                <div className="rec-top">
                  <img src={p.image} alt={p.name} className="rec-thumb" />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="card-category">{p.category}</span>
                      <span className="status-pill badge-near">Score: {rec.score}/100</span>
                    </div>
                    <Link to={`/products/${p._id}`}>
                      <h3 style={{ fontSize: '1.02rem', marginTop: '2px' }}>{p.name}</h3>
                    </Link>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {p.daysRemaining === 0 ? 'Expires today' : `${p.daysRemaining} day(s) left`} &bull; {p.stock} in stock
                    </div>
                  </div>
                </div>

                <div className="rec-message">{rec.message}</div>

                <div className="card-bottom">
                  <div className="price-box">
                    <span className="current-price">₹{p.effectivePrice}</span>
                    {p.effectivePrice < p.price && <span className="old-price">₹{p.price}</span>}
                  </div>
                  <button className="btn btn-primary" onClick={() => addToCart(p)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="section-head">
        <div>
          <h2>Featured Catalogue</h2>
          <p>Fresh everyday Indian pantry essentials and verified near-expiry offers.</p>
        </div>
        <Link to="/products" className="btn btn-outline">
          See All {products.length} Products
        </Link>
      </div>

      <section className="product-grid">
        {featuredProducts.map((product) => (
          <ProductCard key={product._id} product={product} onAddToCart={addToCart} />
        ))}
      </section>
    </div>
  );
}
