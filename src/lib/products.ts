import { queryOptions } from "@tanstack/react-query";

import type { Product } from "./cart";
import { getSupabase } from "./supabase";

export const CATEGORIES = ["All", "Gold", "Platinum", "Silver"] as const;
export type Category = (typeof CATEGORIES)[number];

export const productsQuery = queryOptions({
  queryKey: ["products"],
  staleTime: 5 * 60 * 1000,
  retry: 1,
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await getSupabase()
      .from("products")
      .select("id, name, category, price, image_url")
      .order("id", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => ({
      id: Number(row.id),
      name: String(row.name),
      category: String(row.category),
      price: Number(row.price),
      image_url: typeof row.image_url === "string" ? row.image_url : null,
    }));
  },
});
