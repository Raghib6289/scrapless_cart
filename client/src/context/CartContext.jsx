import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('scrapless_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('scrapless_cart', JSON.stringify(cart));
  }, [cart]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const addToCart = (product, quantity = 1) => {
    if (!product || product.stock <= 0) {
      showToast('This item is currently out of stock.');
      return;
    }
    const productId = product._id || product.id;
    const effectivePrice = product.effectivePrice ?? product.offerPrice ?? product.price;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        const nextQty = existing.qty + quantity;
        if (nextQty > product.stock) {
          showToast(`Maximum available stock reached (${product.stock})`);
          return prev;
        }
        showToast(`Updated ${product.name} quantity in cart`);
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, qty: nextQty, stock: product.stock, effectivePrice }
            : item
        );
      }

      if (quantity > product.stock) {
        showToast(`Only ${product.stock} available in stock`);
        return prev;
      }

      showToast(`Added ${product.name} to cart`);
      return [
        ...prev,
        {
          productId,
          name: product.name,
          category: product.category,
          unit: product.unit,
          price: product.price,
          effectivePrice,
          image: product.image,
          stock: product.stock,
          daysRemaining: product.daysRemaining,
          expiryStatus: product.expiryStatus,
          qty: quantity
        }
      ];
    });
  };

  const updateQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.qty + delta;
          if (nextQty > item.stock) {
            showToast(`Only ${item.stock} available in stock`);
            return item;
          }
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.effectivePrice * item.qty, 0);
  const regularTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const savings = Math.max(0, regularTotal - subtotal);
  const deliveryFee = subtotal === 0 || subtotal >= 300 ? 0 : 35;
  const grandTotal = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        cart,
        isDrawerOpen,
        setIsDrawerOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        totalCount,
        subtotal,
        savings,
        deliveryFee,
        grandTotal,
        toastMessage,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
