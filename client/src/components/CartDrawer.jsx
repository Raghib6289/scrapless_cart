import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CartDrawer() {
  const {
    cart,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQty,
    removeFromCart,
    clearCart,
    totalCount,
    subtotal,
    savings,
    deliveryFee,
    grandTotal,
    showToast
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isDrawerOpen) return null;

  const handleCheckout = async () => {
    setErrorMsg('');
    if (cart.length === 0) return;

    if (!user) {
      setIsDrawerOpen(false);
      showToast('Please sign in to submit your order.');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: cart.map((item) => ({
          productId: item.productId,
          qty: item.qty
        }))
      };
      const res = await axiosClient.post('/orders', payload);
      clearCart();
      setIsDrawerOpen(false);
      showToast(`Order confirmed! ID: ${res.data.order._id.slice(-6).toUpperCase()}`);
      navigate('/orders');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to place order. Please review your cart.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="drawer-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsDrawerOpen(false);
      }}
    >
      <aside className="drawer" aria-label="Shopping Cart">
        <div className="drawer-header">
          <h3>Shopping Cart ({totalCount})</h3>
          <button
            onClick={() => setIsDrawerOpen(false)}
            style={{ fontSize: '1.5rem', lineHeight: 1, color: 'var(--text-muted)' }}
            aria-label="Close cart"
          >
            &times;
          </button>
        </div>

        <div className="drawer-items">
          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <p style={{ fontWeight: 600 }}>Your cart is empty.</p>
              <p style={{ fontSize: '0.85rem', marginTop: '6px' }}>
                Browse fresh groceries or Near-Expiry Deals to start saving.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-item" key={item.productId}>
                <img src={item.image} alt={item.name} className="cart-item-img" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    ₹{item.effectivePrice} &bull; {item.unit}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                    <button
                      className="qty-btn"
                      onClick={() => updateQty(item.productId, -1)}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.qty}</span>
                    <button
                      className="qty-btn"
                      onClick={() => updateQty(item.productId, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      style={{
                        marginLeft: 'auto',
                        fontSize: '0.8rem',
                        color: 'var(--danger)',
                        fontWeight: 600
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="drawer-footer">
          <div className="summary-line">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="summary-line" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            <span>Near-Expiry & Offer Savings</span>
            <span>- ₹{savings}</span>
          </div>
          <div className="summary-line">
            <span>Delivery (Free above ₹300)</span>
            <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
          </div>
          <div className="summary-line summary-total">
            <span>Total</span>
            <span>₹{grandTotal}</span>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.85rem', padding: '0.7rem' }}
            disabled={cart.length === 0 || submitting}
            onClick={handleCheckout}
          >
            {submitting ? 'Confirming Order...' : 'Submit Order'}
          </button>
        </div>
      </aside>
    </div>
  );
}
