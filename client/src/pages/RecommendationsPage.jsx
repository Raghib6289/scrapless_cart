import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function RecommendationsPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [recommendations, setRecommendations] = useState([]);
  const [thresholdDays, setThresholdDays] = useState(3);
  const [weights, setWeights] = useState(null);
  const [aiMode, setAiMode] = useState('deterministic-fallback');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const userId = user?.id || 'guest';
    axiosClient
      .get(`/recommendations/${userId}`)
      .then((res) => {
        setRecommendations(res.data.recommendations || []);
        setThresholdDays(res.data.thresholdDays || 3);
        setWeights(res.data.weights || null);
        setAiMode(res.data.aiMode || 'deterministic-fallback');
      })
      .catch((err) => console.error('Recommendations error:', err))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="container">
      <div className="section-head">
        <div>
          <h2>Near-Expiry Rescue Offers &amp; AI Recommendations</h2>
          <p>
            Deterministic backend logic selects in-stock items within{' '}
            <strong>{thresholdDays} day(s)</strong> of expiry and excludes all expired products.
          </p>
        </div>
      </div>

      <div className="panel-card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <strong style={{ color: 'var(--navy)' }}>Weighted Recommendation Score Formula</strong>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {weights
              ? `${Math.round(weights.expiryCloseness * 100)}% Expiry Closeness • ${Math.round(
                  weights.purchaseHistory * 100
                )}% Purchase History • ${Math.round(weights.popularity * 100)}% Popularity • ${Math.round(
                  weights.discountPercentage * 100
                )}% Discount`
              : '40% Expiry Closeness • 30% Purchase History • 20% Popularity • 10% Discount'}
          </div>
        </div>
        <div>
          <span className="status-pill badge-normal">
            Recommendation Text: {aiMode === 'gemini-enabled' ? 'Google Gemini API' : 'Deterministic Fallback'}
          </span>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Calculating personalized recommendations...</p>
      ) : recommendations.length === 0 ? (
        <div className="panel-card">
          No eligible near-expiry products are currently available within {thresholdDays} day(s).
        </div>
      ) : (
        <div className="rec-grid">
          {recommendations.map((rec) => {
            const p = rec.product;
            const b = rec.scoreBreakdown || {};
            return (
              <article className="rec-card" key={p._id}>
                <div className="rec-top">
                  <img src={p.image} alt={p.name} className="rec-thumb" />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="card-category">{p.category}</span>
                      <span className="status-pill badge-near">Rank Score: {rec.score}/100</span>
                    </div>
                    <Link to={`/products/${p._id}`}>
                      <h3 style={{ fontSize: '1.05rem', marginTop: '2px' }}>{p.name}</h3>
                    </Link>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {p.daysRemaining === 0 ? 'Expires today' : `${p.daysRemaining} day(s) left`} &bull;{' '}
                      {p.stock} left &bull; {p.unit}
                    </div>
                  </div>
                </div>

                <div className="rec-message">
                  <strong style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '2px' }}>
                    {rec.source === 'gemini' ? 'Gemini AI Message' : 'Smart Offer Summary'}
                  </strong>
                  {rec.message}
                </div>

                <div className="score-bars">
                  <div>
                    Expiry Closeness ({b.expiryCloseness}%)
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${b.expiryCloseness || 0}%` }} />
                    </div>
                  </div>
                  <div>
                    Purchase History ({b.purchaseHistory}%)
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${b.purchaseHistory || 0}%` }} />
                    </div>
                  </div>
                  <div>
                    Popularity ({b.popularity}%)
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${b.popularity || 0}%` }} />
                    </div>
                  </div>
                  <div>
                    Discount ({b.discountPercentage}%)
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${b.discountPercentage || 0}%` }} />
                    </div>
                  </div>
                </div>

                <div className="card-bottom">
                  <div className="price-box">
                    <span className="current-price">₹{p.effectivePrice}</span>
                    {p.effectivePrice < p.price && (
                      <>
                        <span className="old-price">₹{p.price}</span>
                        <span className="status-pill badge-near">{p.discountPercent}% OFF</span>
                      </>
                    )}
                  </div>
                  <button className="btn btn-primary" onClick={() => addToCart(p)}>
                    Add to Cart
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
