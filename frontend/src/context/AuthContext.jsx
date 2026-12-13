import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("sc_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("sc_token")));

  const persistSession = useCallback((token, userData) => {
    localStorage.setItem("sc_token", token);
    localStorage.setItem("sc_user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem("sc_token");
    localStorage.removeItem("sc_user");
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("sc_token");
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    axiosClient
      .get("/auth/me")
      .then((res) => {
        if (!cancelled && res.data?.user) {
          localStorage.setItem("sc_user", JSON.stringify(res.data.user));
          setUser(res.data.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener("sc-auth-expired", handleExpired);
    return () => window.removeEventListener("sc-auth-expired", handleExpired);
  }, []);

  const login = async (email, password) => {
    const { data } = await axiosClient.post("/auth/login", { email, password });
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async ({ name, email, password, preferredCategories = [] }) => {
    const { data } = await axiosClient.post("/auth/register", {
      name,
      email,
      password,
      preferredCategories,
    });
    persistSession(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
