import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import type { Product } from "@/utils/types";

interface WishlistContextValue {
  items: Product[];
  count: number;
  has: (id: string) => boolean;
  toggle: (p: Product) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const KEY = "toytreasure.wishlist";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const has = useCallback((id: string) => items.some((i) => i._id === id), [items]);

  const toggle = useCallback((p: Product) => {
    setItems((prev) => {
      if (prev.some((i) => i._id === p._id)) {
        toast.success("Removed from wishlist");
        return prev.filter((i) => i._id !== p._id);
      }
      toast.success("Added to wishlist");
      return [...prev, p];
    });
  }, []);

  const remove = useCallback((id: string) => setItems((p) => p.filter((i) => i._id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<WishlistContextValue>(() => ({
    items, count: items.length, has, toggle, remove, clear,
  }), [items, has, toggle, remove, clear]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
