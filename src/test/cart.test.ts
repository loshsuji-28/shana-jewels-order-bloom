import { describe, expect, it } from "vitest";

import {
  addressSchema,
  addToCart,
  cartTotal,
  clampQuantity,
  formatINR,
  parseStoredCart,
  removeFromCart,
  setQuantity,
  toOrderItems,
  type Product,
} from "@/lib/cart";

const ring: Product = { id: 1, name: "Gold Ring", category: "Gold", price: 25000, image_url: null };
const chain: Product = { id: 11, name: "Silver Ring", category: "Silver", price: 1500, image_url: null };

describe("cart rules", () => {
  it("keeps quantity between 1 and 10", () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-3)).toBe(1);
    expect(clampQuantity(11)).toBe(10);
    expect(clampQuantity(Number.NaN)).toBe(1);
    let cart = addToCart([], ring);
    for (let i = 0; i < 20; i++) cart = addToCart(cart, ring);
    expect(cart).toHaveLength(1);
    expect(cart[0]?.quantity).toBe(10);
    expect(setQuantity(cart, 1, 0)[0]?.quantity).toBe(1);
  });

  it("totals unit price times quantity and removes products", () => {
    let cart = addToCart(addToCart([], ring), chain);
    cart = setQuantity(cart, 11, 2);
    expect(cartTotal(cart)).toBe(28000);
    expect(toOrderItems(cart)).toEqual([
      { product_id: 1, quantity: 1 },
      { product_id: 11, quantity: 2 },
    ]);
    cart = removeFromCart(cart, 1);
    expect(cartTotal(cart)).toBe(3000);
  });

  it("ignores a corrupted saved cart and clamps saved quantities", () => {
    expect(parseStoredCart("not json")).toEqual([]);
    expect(parseStoredCart(JSON.stringify([{ ...ring, quantity: 99 }, { id: "x" }]))).toEqual([
      { ...ring, quantity: 10 },
    ]);
  });

  it("formats prices in Indian rupees with Indian grouping", () => {
    expect(formatINR(125000)).toBe("₹1,25,000");
  });
});

describe("address rules", () => {
  const valid = {
    fullName: "Asha Rao",
    phone: "9876543210",
    address: "12 MG Road",
    city: "Chennai",
    pincode: "600001",
  };

  it("accepts a complete address", () => {
    expect(addressSchema.safeParse(valid).success).toBe(true);
  });

  it("requires every field, a 10-digit phone and a 6-digit PIN", () => {
    expect(addressSchema.safeParse({ ...valid, fullName: "  " }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, address: "" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, city: "" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, phone: "98765" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, phone: "98765432101" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, pincode: "6000" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, pincode: "60000a" }).success).toBe(false);
  });
});
