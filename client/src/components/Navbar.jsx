import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalCount, setIsDrawerOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container nav-container">
        <Link to="/" className="logo">
          <span className="logo-mark">SC</span>
          <span>SCRAPLESS-CART</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Catalogue
          </NavLink>
          <NavLink to="/recommendations" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Near-Expiry Deals
          </NavLink>
          {user && (
            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Orders
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Admin Inventory
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <div className="user-pill">
              <span>{user.name}</span>
              <span className="role-chip">{user.role}</span>
              <button
                onClick={handleLogout}
                style={{ color: 'var(--danger)', fontWeight: 700, fontSize: '0.8rem', marginLeft: '4px' }}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-outline">
              Sign In
            </Link>
          )}

          <button
            className="cart-btn"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open cart"
          >
            <span>Cart</span>
            <span className="cart-count">{totalCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
