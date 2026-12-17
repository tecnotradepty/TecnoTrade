"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export interface CartItem {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  quantity: number;
}

interface CartContextValue {
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addedItemNotification: string | null;
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  totalCartPrice: number;
  totalCartCount: number;
}

const CART_STORAGE_KEY = "tecnotrade_cart_v1";
const EMPTY_CART: CartItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedCart: CartItem[] = EMPTY_CART;

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedCart;
    cachedRaw = raw;
    if (!raw) {
      cachedCart = EMPTY_CART;
      return cachedCart;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedCart = EMPTY_CART;
      return cachedCart;
    }
    cachedCart = parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.price === "number" &&
        typeof item.quantity === "number" &&
        item.quantity > 0
    );
    return cachedCart;
  } catch {
    return cachedCart;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeCart(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) {
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function writeCart(next: CartItem[]): void {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedCart = next;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((listener) => listener());
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const cart = useSyncExternalStore(
    subscribeCart,
    readCartSnapshot,
    getServerSnapshot
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addedItemNotification, setAddedItemNotification] = useState<string | null>(
    null
  );
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const addToCart = useCallback((item: Omit<CartItem, "quantity">) => {
    const prev = readCartSnapshot();
    const existing = prev.find((i) => i.id === item.id);
    const next = existing
      ? prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [...prev, { ...item, quantity: 1 }];
    writeCart(next);

    setAddedItemNotification(item.title);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setAddedItemNotification(null);
    }, 2500);
  }, []);

  const removeFromCart = useCallback((id: string) => {
    writeCart(readCartSnapshot().filter((i) => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    const next = readCartSnapshot()
      .map((i) => {
        if (i.id === id) {
          const newQty = i.quantity + delta;
          return newQty > 0 ? { ...i, quantity: newQty } : null;
        }
        return i;
      })
      .filter((item): item is CartItem => item !== null);
    writeCart(next);
  }, []);

  const clearCart = useCallback(() => {
    writeCart([]);
  }, []);

  const totalCartPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      isCartOpen,
      setIsCartOpen,
      addedItemNotification,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalCartPrice,
      totalCartCount,
    }),
    [
      cart,
      isCartOpen,
      addedItemNotification,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalCartPrice,
      totalCartCount,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
