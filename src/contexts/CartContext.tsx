'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem } from '@/types/cartItem';
import { STORAGE_KEY } from '@/config/storage';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  countCartQuantity: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const getSafeLocalStorage = (): Storage | null => {
  if (typeof window === 'undefined') return null;

  const storage = window.localStorage;
  if (
    !storage ||
    typeof storage.getItem !== 'function' ||
    typeof storage.setItem !== 'function' ||
    typeof storage.removeItem !== 'function'
  ) {
    return null;
  }

  return storage;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false); // Thêm dòng này
  useEffect(() => {
    const storage = getSafeLocalStorage();
    const stored = storage?.getItem(STORAGE_KEY.CART);
    if (stored) {
      try {
        setCart(JSON.parse(stored));
      } catch (error) {
        console.error('Lỗi parse giỏ hàng:', error);
      }
    }
    setIsHydrated(true); // Đã load xong từ localStorage
  }, []);

  // Chỉ lưu khi đã Hydrated xong và cart thay đổi
  useEffect(() => {
    if (isHydrated) {
      const storage = getSafeLocalStorage();
      storage?.setItem(STORAGE_KEY.CART, JSON.stringify(cart));
    }
  }, [cart, isHydrated]);

  // Ngăn chặn việc render nội dung con nếu chưa Hydrated xong
  // (Để tránh lệch dữ liệu giữa Server và Client)
  if (!isHydrated) {
    return null; // Hoặc một cái Loading spinner
  }
  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      if (exists) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      } else {
        return [...prev, item];
      }
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setCart([]);

  function countCartQuantity(): number {
    try {
      return cart.length;
    } catch (error) {
      console.error('Invalid cart in localStorage:', error);
      return 0;
    }
  }
  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        countCartQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
