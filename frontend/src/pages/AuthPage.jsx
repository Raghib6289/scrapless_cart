import { AlertCircle, Eye, EyeOff, Leaf, Lock, Mail, ShieldCheck, User, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const CATEGORY_OPTIONS = [
  "Dairy & Eggs",
  "Bakery",
  "Fresh Produce",
  "Beverages",
  "Pantry",
  "Snacks",
];

export default function AuthPage({ defaultMode = "login" }) {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(defaultMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preferredCategories, setPreferredCategories] = useState(["Dairy & Eggs", "Bakery"]);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = location.state?.from || "/";

  useEffect(() => {
    setMode(defaultMode);
    setError("");
  }, [defaultMode]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const toggleCategory = (cat) => {
    setPreferredCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "login") {
        const loggedUser = await login(email.trim(), password);
        navigate(loggedUser.role === "admin" && redirectTo === "/" ? "/admin" : redirectTo, {
          replace: true,
        });
      } else {
        if (name.trim().length < 2) {
          setError("Please enter your full name (at least 2 characters).");
          setSubmitting(false);
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters long.");
          setSubmitting(false);
          return;
        }
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          preferredCategories,
        });
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Authentication failed. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setMode("login");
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
      setError(err.response?.data?.message || "Demo login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg md:grid-cols-5">
        {/* Left Branding & Demo Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-8 text-white md:col-span-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Leaf className="h-4 w-4 text-emerald-200" />
              SCRAPLESS-CART Auth
            </div>
            <h1 className="mt-5 text-2xl font-extrabold leading-tight">
              {mode === "login"
                ? "Welcome back to Zero-Waste Shopping"
                : "Join the Food-Rescue Marketplace"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100">
              Sign in to unlock personalized AI flash deals, atomic checkout protection, and order
              history tracking.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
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
                  Demo Customer
                </div>
                <div className="text-xs text-emerald-100">customer@scrapless.com</div>
              </div>
              <span className="rounded-lg bg-white/20 px-2 py-1 text-xs font-semibold">
                Sign In
              </span>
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
                  Demo Admin
                </div>
                <div className="text-xs text-emerald-100">admin@scrapless.com</div>
              </div>
              <span className="rounded-lg bg-white/20 px-2 py-1 text-xs font-semibold">
                Sign In
              </span>
            </button>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="p-8 md:col-span-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="mt-6 text-2xl font-extrabold text-slate-900">
            {mode === "login" ? "Sign in to your account" : "Create your customer account"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "login"
              ? "Enter your email and password to continue."
              : "Register for free to rescue near-expiry groceries at up to 35% off."}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            )}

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
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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
                  placeholder={mode === "register" ? "At least 6 characters" : "Enter password"}
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-11 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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

            {mode === "register" && (
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Preferred Categories (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_OPTIONS.map((cat) => {
                    const active = preferredCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          active
                            ? "bg-emerald-600 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Authenticating..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
