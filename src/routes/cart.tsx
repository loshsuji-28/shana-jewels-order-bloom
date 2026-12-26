import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { formatINR, MAX_QTY, MIN_QTY } from "@/lib/cart";
import { useCart } from "@/lib/cart-context";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — SHANA JEWELS" },
      { name: "description", content: "Review the jewellery in your SHANA JEWELS cart." },
      { property: "og:title", content: "Your Cart — SHANA JEWELS" },
      { property: "og:description", content: "Review the jewellery in your SHANA JEWELS cart." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, total, ready, setQty, remove } = useCart();

  return (
    <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="text-center">
        <p className="eyebrow">Your Selection</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">Shopping Cart</h1>
      </div>

      {!ready ? (
        <div role="status" aria-label="Loading cart" className="mt-12 h-40 animate-pulse bg-muted" />
      ) : items.length === 0 ? (
        <div className="mx-auto mt-12 flex max-w-md flex-col items-center border border-border bg-card px-8 py-14 text-center shadow-soft">
          <ShoppingBag className="size-10 text-gold" strokeWidth={1} aria-hidden />
          <h2 className="mt-5 text-3xl">Your cart is empty</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Pieces you add from the collection will appear here.
          </p>
          <Button asChild className="mt-8 h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]">
            <Link to="/">Continue Shopping</Link>
          </Button>
        </div>
      ) : (
        <>
          <ul className="mt-12 divide-y divide-border border-y border-border">
            {items.map((item) => (
              <li
                key={item.id}
                data-testid="cart-item"
                className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:gap-6"
              >
                <ProductImage src={item.image_url} alt={item.name} className="aspect-square" />
                <div className="min-w-0">
                  <p className="eyebrow">{item.category}</p>
                  <h2 className="mt-1 truncate text-2xl">{item.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatINR(item.price)} each
                  </p>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:justify-end sm:gap-6">
                  <div className="flex items-center border border-border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-none"
                      aria-label={`Decrease quantity of ${item.name}`}
                      disabled={item.quantity <= MIN_QTY}
                      onClick={() => setQty(item.id, item.quantity - 1)}
                    >
                      <Minus />
                    </Button>
                    <span
                      aria-label={`Quantity of ${item.name}`}
                      className="w-9 text-center text-sm tabular-nums"
                    >
                      {item.quantity}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-none"
                      aria-label={`Increase quantity of ${item.name}`}
                      disabled={item.quantity >= MAX_QTY}
                      onClick={() => setQty(item.id, item.quantity + 1)}
                    >
                      <Plus />
                    </Button>
                  </div>
                  <p className="w-28 text-right text-sm tabular-nums" data-testid="line-subtotal">
                    {formatINR(item.price * item.quantity)}
                  </p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-none text-muted-foreground hover:text-destructive"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => remove(item.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 ml-auto max-w-sm space-y-3">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
            <div className="hairline" />
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.22em]">Total</span>
              <span className="font-display text-3xl tabular-nums" data-testid="cart-total">
                {formatINR(total)}
              </span>
            </div>
          </div>

          <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]"
            >
              <Link to="/">Continue Shopping</Link>
            </Button>
            <Button asChild className="h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]">
              <Link to="/address">Proceed to Address</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
