import { z } from "zod";

export const MIN_QTY = 1;
export const MAX_QTY = 10;

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
};

export type CartItem = Product & { quantity: number };

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return MIN_QTY;
  return Math.min(MAX_QTY, Math.max(MIN_QTY, Math.trunc(quantity)));
}

export function addToCart(cart: CartItem[], product: Product): CartItem[] {
  const existing = cart.find((item) => item.id === product.id);
  if (!existing) return [...cart, { ...product, quantity: MIN_QTY }];
  return cart.map((item) =>
    item.id === product.id ? { ...item, quantity: clampQuantity(item.quantity + 1) } : item,
  );
}

export function setQuantity(cart: CartItem[], id: number, quantity: number): CartItem[] {
  return cart.map((item) =>
    item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item,
  );
}

export function removeFromCart(cart: CartItem[], id: number): CartItem[] {
  return cart.filter((item) => item.id !== id);
}

export function cartTotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function cartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function toOrderItems(cart: CartItem[]) {
  return cart.map((item) => ({ product_id: item.id, quantity: item.quantity }));
}

const storedItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  category: z.string(),
  price: z.number().nonnegative(),
  image_url: z.string().nullable(),
  quantity: z.number(),
});

/** Reads a saved cart, dropping anything malformed and clamping quantities. */
export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const items: CartItem[] = [];
    for (const entry of parsed) {
      const result = storedItemSchema.safeParse(entry);
      if (result.success && !items.some((item) => item.id === result.data.id)) {
        items.push({ ...result.data, quantity: clampQuantity(result.data.quantity) });
      }
    }
    return items;
  } catch {
    return [];
  }
}

export const addressSchema = z.object({
  fullName: z.string().trim().min(1, "Please enter your full name.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a 10-digit phone number."),
  address: z.string().trim().min(1, "Please enter your delivery address.").max(300),
  city: z.string().trim().min(1, "Please enter your city.").max(60),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a 6-digit PIN code."),
});

export type AddressValues = z.infer<typeof addressSchema>;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inr.format(amount);
}
