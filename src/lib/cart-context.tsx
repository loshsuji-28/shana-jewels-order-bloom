import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import {
  addToCart,
  cartCount,
  cartTotal,
  parseStoredCart,
  removeFromCart,
  setQuantity,
  type CartItem,
  type Product,
} from "./cart";

const STORAGE_KEY = "shana-jewels-cart";

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  /** False until the saved cart has been read in the browser. */
  ready: boolean;
  add: (product: Product) => void;
  setQty: (id: number, quantity: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(parseStoredCart(window.localStorage.getItem(STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((product: Product) => setItems((c) => addToCart(c, product)), []);
  const setQty = useCallback(
    (id: number, quantity: number) => setItems((c) => setQuantity(c, id, quantity)),
    [],
  );
  const remove = useCallback((id: number) => setItems((c) => removeFromCart(c, id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: cartCount(items),
      total: cartTotal(items),
      ready,
      add,
      setQty,
      remove,
      clear,
    }),
    [items, ready, add, setQty, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
