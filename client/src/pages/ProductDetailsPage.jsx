import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useCart } from '../context/CartContext';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [thresholdDays, setThresholdDays] = useState(3);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    axiosClient
      .get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data.product);
        setThresholdDays(res.data.thresholdDays || 3);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Product could not be loaded.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="alert alert-error">{error || 'Product not found.'}</div>
        <Link to="/products" className="btn btn-outline">
          &larr; Back to Catalogue
        </Link>
      </div>
    );
  }

  const expiryFormatted = new Date(product.expiryDate).toISOString().slice(0, 10);

  return (
    <div className="container" style={{ paddingTop: '1.5rem' }}>
      <Link to="/products" className="btn btn-outline">
        &larr; Back to Catalogue
      </Link>

      <div className="detail-card">
        <div>
          <img src={product.image} alt={product.name} className="detail-img" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="card-category">{product.category}</span>
            <span
              className={`status-pill ${
                product.expiryStatus === 'NEAR_EXPIRY' ? 'badge-near' : 'badge-normal'
              }`}
            >
              {product.expiryStatus === 'NEAR_EXPIRY'
                ? `NEAR_EXPIRY (≤ ${thresholdDays}d threshold)`
                : 'NORMAL INVENTORY'}
            </span>
          </div>

          <h1 style={{ fontSize: '1.75rem', margin: '0.5rem 0', color: 'var(--navy)' }}>
            {product.name}
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            {product.description}
          </p>

          <div className="spec-grid">
            <div>
              <strong>Pack Size / Unit:</strong>
              <div>{product.unit}</div>
            </div>
            <div>
              <strong>Available Stock:</strong>
              <div>{product.stock > 0 ? `${product.stock} units` : 'Out of stock'}</div>
            </div>
            <div>
              <strong>Expiry Date:</strong>
              <div>{expiryFormatted}</div>
            </div>
            <div>
              <strong>Remaining Shelf Life:</strong>
              <div style={{ fontWeight: 700, color: product.expiryStatus === 'NEAR_EXPIRY' ? 'var(--accent)' : 'var(--primary)' }}>
                {product.daysRemaining === 0
                  ? 'Expires today'
                  : `${product.daysRemaining} day(s) remaining`}
              </div>
            </div>
          </div>

          <div className="price-box" style={{ margin: '0.5rem 0 1.25rem' }}>
            <span className="current-price" style={{ fontSize: '1.65rem' }}>
              ₹{product.effectivePrice}
            </span>
            {product.effectivePrice < product.price && (
              <>
                <span className="old-price" style={{ fontSize: '1.05rem' }}>
                  ₹{product.price}
                </span>
                <span className="status-pill badge-near">{product.discountPercent}% OFF</span>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                className="qty-btn"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
              >
                -
              </button>
              <span style={{ fontWeight: 700, minWidth: '24px', textAlign: 'center' }}>{qty}</span>
              <button
                className="qty-btn"
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                disabled={qty >= product.stock}
              >
                +
              </button>
            </div>

            <button
              className="btn btn-primary"
              style={{ flex: 1, padding: '0.75rem 1.25rem' }}
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty)}
            >
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
