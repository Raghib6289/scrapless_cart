import {
  LogIn,
  LogOut,
  Menu,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Tag,
  User as UserIcon,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import BrandLogo from "./BrandLogo";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-emerald-50 text-emerald-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={isAuthenticated ? "/" : "/login"}>
          <BrandLogo />
        </Link>

        {isAuthenticated && (
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/catalogue" className={navLinkClass}>
              Catalogue
            </NavLink>
            <NavLink to="/offers" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-amber-600" />
                Flash Deals
              </span>
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <PackageCheck className="h-3.5 w-3.5" />
                Orders
              </span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </span>
              </NavLink>
            )}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link
                to="/cart"
                className="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <ShoppingCart className="h-4 w-4 text-emerald-600" />
                <span className="hidden sm:inline">Cart</span>
                {itemCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Link>

              <div className="hidden items-center gap-2 md:flex">
                <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <UserIcon className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{user.name}</span>
                  {isAdmin && (
                    <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                      Admin
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 md:hidden"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`
                }
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
                  }`
                }
              >
                <UserPlus className="h-4 w-4" />
                Sign Up
              </NavLink>
            </div>
          )}
        </div>
      </div>

      {isAuthenticated && mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/catalogue" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Catalogue
            </NavLink>
            <NavLink to="/offers" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Flash Deals
            </NavLink>
            <NavLink to="/orders" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Orders
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Admin Dashboard
              </NavLink>
            )}
            <div className="mt-2 border-t border-slate-100 pt-2">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Logout ({user.name})
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
