import React from 'react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product, onAddToCart }) {
  const id = product._id || product.id;
  const effectivePrice = product.effectivePrice ?? product.offerPrice ?? product.price;
  const hasOffer = effectivePrice < product.price;
  const expiryBadgeClass =
    product.expiryStatus === 'NEAR_EXPIRY' ? 'badge-near' : 'badge-normal';

  const expiryLabel =
    product.daysRemaining === 0
      ? 'Expires Today'
      : product.daysRemaining === 1
        ? '1 day left'
        : `${product.daysRemaining} days left`;

  return (
    <article className="product-card">
      <Link to={`/products/${id}`} className="card-img-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.discountPercent > 0 && (
          <span className="badge-top-left">{product.discountPercent}% OFF</span>
        )}
        <span className={`badge-top-right ${expiryBadgeClass}`}>
          {product.expiryStatus === 'NEAR_EXPIRY' ? `Near Expiry • ${expiryLabel}` : expiryLabel}
        </span>
      </Link>

      <div className="card-content">
        <span className="card-category">{product.category}</span>
        <Link to={`/products/${id}`}>
          <h3 className="card-title">{product.name}</h3>
        </Link>
        <p className="card-meta">
          {product.unit} &bull; {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </p>

        <div className="card-bottom">
          <div className="price-box">
            <span className="current-price">₹{effectivePrice}</span>
            {hasOffer && <span className="old-price">₹{product.price}</span>}
          </div>

          <button
            className="btn btn-primary"
            disabled={product.stock <= 0}
            onClick={() => onAddToCart(product)}
          >
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </article>
  );
}
