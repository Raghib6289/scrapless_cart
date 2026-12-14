import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import SaleFlashcardPopup from "../components/SaleFlashcardPopup";
import { useAuth } from "./AuthContext";

const FlashcardContext = createContext(null);

const AUTO_POPUP_ROUTES = new Set(["/", "/catalogue"]);

export function FlashcardProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setRecommendations([]);
      setPopupOpen(false);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const targetId = user?._id || "me";
    setLoading(true);

    axiosClient
      .get(`/recommendations/${targetId}`)
      .then((res) => {
        if (!cancelled) {
          const list = res.data?.recommendations || [];
          setRecommendations(list);
          if (list.length > 0 && AUTO_POPUP_ROUTES.has(location.pathname)) {
            setPopupOpen(true);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setRecommendations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Only refetch when authenticated user changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?._id]);

  // Auto-open on Home & Catalogue; keep closed on Flash Deals (/offers) & Cart (/cart)
  useEffect(() => {
    if (!isAuthenticated || !recommendations.length) {
      setPopupOpen(false);
      return;
    }
    if (AUTO_POPUP_ROUTES.has(location.pathname)) {
      setPopupOpen(true);
    } else {
      setPopupOpen(false);
    }
  }, [isAuthenticated, location.pathname, recommendations.length]);

  const openPopup = useCallback(() => {
    if (recommendations.length > 0) {
      setPopupOpen(true);
    }
  }, [recommendations.length]);

  const closePopup = useCallback(() => {
    setPopupOpen(false);
  }, []);

  return (
    <FlashcardContext.Provider value={{ recommendations, loading, openPopup, closePopup }}>
      {children}
      <SaleFlashcardPopup
        recommendations={recommendations}
        open={popupOpen}
        onClose={closePopup}
        userName={user?.name || ""}
      />
    </FlashcardContext.Provider>
  );
}

export function useFlashcards() {
  const ctx = useContext(FlashcardContext);
  if (!ctx) throw new Error("useFlashcards must be used inside FlashcardProvider");
  return ctx;
}
