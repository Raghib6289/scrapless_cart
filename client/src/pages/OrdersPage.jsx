import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    axiosClient
      .get('/orders/my')
      .then((res) => setOrders(res.data.orders || []))
      .catch((err) => console.error('Orders fetch error:', err))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="panel-card" style={{ textAlign: 'center', padding: '2rem' }}>
          <h2>Sign in to view your order history</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem' }}>
            Your past orders also personalize your Near-Expiry recommendations.
          </p>
          <Link to="/login" className="btn btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="section-head">
        <div>
          <h2>My Orders</h2>
          <p>Confirmed purchases and cumulative savings from near-expiry deals.</p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3>No orders placed yet</h3>
          <p style={{ color: 'var(--text-muted)', margin: '6px 0 1rem' }}>
            Add products to your cart and submit an order to see it here.
          </p>
          <Link to="/products" className="btn btn-primary">
            Browse Catalogue
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div className="panel-card" key={order._id}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                paddingBottom: '0.75rem',
                marginBottom: '0.75rem',
                borderBottom: '1px solid var(--border)'
              }}
            >
              <div>
                <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Placed on {new Date(order.createdAt).toLocaleString()}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="status-pill badge-normal">{order.status}</span>
                <strong style={{ fontSize: '1.05rem', color: 'var(--navy)' }}>
                  Total: ₹{order.totalAmount}
                </strong>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item._id}>
                      <td>{item.name}</td>
                      <td>{item.category}</td>
                      <td>{item.qty}</td>
                      <td>₹{item.effectivePrice}</td>
                      <td>₹{item.effectivePrice * item.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {order.savings > 0 && (
              <div style={{ marginTop: '0.75rem', fontSize: '0.86rem', color: 'var(--primary)', fontWeight: 700 }}>
                You saved ₹{order.savings} on this order!
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
