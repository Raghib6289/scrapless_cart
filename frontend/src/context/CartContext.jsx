import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "sc_cart_items";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    if (!product?.expiryMeta?.isSellable) return;
    setItems((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item._id === product._id
            ? { ...product, quantity: nextQty }
            : item
        );
      }
      return [...prev, { ...product, quantity: Math.min(product.stock, quantity) }];
    });
  };

  const updateQuantity = (productId, quantity) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item._id !== productId) return item;
          const clamped = Math.max(0, Math.min(item.stock, quantity));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item._id !== productId));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    let itemCount = 0;
    let subtotal = 0;
    let originalTotal = 0;

    for (const item of items) {
      const unitEffective = item.expiryMeta?.effectivePrice ?? item.price;
      itemCount += item.quantity;
      subtotal += unitEffective * item.quantity;
      originalTotal += item.price * item.quantity;
    }

    return {
      itemCount,
      subtotal: Number(subtotal.toFixed(2)),
      originalTotal: Number(originalTotal.toFixed(2)),
      totalSavings: Number(Math.max(0, originalTotal - subtotal).toFixed(2)),
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
