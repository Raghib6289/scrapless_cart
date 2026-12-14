import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = location.state?.from || "/";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedUser = await login(email.trim(), password);
      navigate(loggedUser.role === "admin" && redirectTo === "/" ? "/admin" : redirectTo, {
        replace: true,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
    setSubmitting(true);
    try {
      const loggedUser = await login(demoEmail, demoPassword);
      navigate(loggedUser.role === "admin" && redirectTo === "/" ? "/admin" : redirectTo, {
        replace: true,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Demo sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-5xl items-center px-4 py-10 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl md:grid-cols-5">
        {/* Welcome Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-8 text-white md:col-span-2">
          <div>
            <div className="inline-flex rounded-2xl bg-white/95 px-3.5 py-2 shadow-sm">
              <BrandLogo showTagline={false} />
            </div>
            <h1 className="mt-6 text-2xl font-extrabold leading-snug">
              Fresh groceries &amp; daily flash savings await.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100">
              Sign in to browse our curated market catalogue, unlock personalized sale flashcards,
              and track your orders.
            </p>
          </div>

          <div className="mt-8 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
              Quick Demo Access
            </p>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin("customer@scrapless.com", "Customer@123")}
              className="flex w-full items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-left transition hover:bg-white/20 disabled:opacity-60"
            >
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <UserCheck className="h-4 w-4 text-emerald-200" />
                  Customer Demo
                </div>
                <div className="text-xs text-emerald-100">customer@scrapless.com</div>
              </div>
              <ArrowRight className="h-4 w-4 text-emerald-100" />
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin("admin@scrapless.com", "Admin@123")}
              className="flex w-full items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-left transition hover:bg-white/20 disabled:opacity-60"
            >
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  Store Admin Demo
                </div>
                <div className="text-xs text-emerald-100">admin@scrapless.com</div>
              </div>
              <ArrowRight className="h-4 w-4 text-emerald-100" />
            </button>
          </div>
        </div>

        {/* Simple Login Form */}
        <div className="flex flex-col justify-center p-8 sm:p-10 md:col-span-3">
          <div className="mb-6">
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              Member Sign In
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-slate-900">Sign in to continue</h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter your email and password to access the storefront.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-11 text-sm transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 rounded p-0.5 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            New to SCRAPLESS-CART?{" "}
            <Link
              to="/signup"
              state={{ from: redirectTo }}
              className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Create a free account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
