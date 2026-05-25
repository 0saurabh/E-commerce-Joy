import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import type { CartItem, Product } from "@/utils/types";

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  coupon: string | null;
  add: (p: Product, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  applyCoupon: (code: string) => boolean;
}

export const CartContext = createContext<CartContextValue | null>(null);
const KEY = "toytreasure.cart";
const COUPON_KEY = "toytreasure.coupon";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
      const c = localStorage.getItem(COUPON_KEY);
      if (c) setCoupon(c);
    } catch {
      // ignore JSON parse/localStorage errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const add = useCallback((p: Product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === p._id);
      if (existing) {
        return prev.map((i) =>
          i.productId === p._id ? { ...i, quantity: Math.min(i.stock, i.quantity + qty) } : i,
        );
      }
      return [
        ...prev,
        {
          productId: p._id,
          name: p.name,
          price: p.price,
          image: p.images[0],
          quantity: qty,
          stock: p.stock,
        },
      ];
    });
    toast.success(`${p.name} added to cart`);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== id));
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === id ? { ...i, quantity: Math.max(1, Math.min(i.stock, qty)) } : i,
      ),
    );
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setCoupon(null);
    if (typeof window !== "undefined") localStorage.removeItem(COUPON_KEY);
  }, []);

  const applyCoupon = useCallback((code: string) => {
    const valid = code.trim().toUpperCase() === "TOY10";
    if (valid) {
      setCoupon("TOY10");
      if (typeof window !== "undefined") localStorage.setItem(COUPON_KEY, "TOY10");
      toast.success("Coupon applied: 10% off");
    } else {
      toast.error("Invalid coupon code");
    }
    return valid;
  }, []);

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 49;
  const discount = coupon === "TOY10" ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal + shipping - discount);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count,
      subtotal,
      shipping,
      discount,
      total,
      coupon,
      add,
      remove,
      setQty,
      clear,
      applyCoupon,
    }),
    [
      items,
      count,
      subtotal,
      shipping,
      discount,
      total,
      coupon,
      add,
      remove,
      setQty,
      clear,
      applyCoupon,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Move useCart to a separate file to comply with Fast Refresh requirements
