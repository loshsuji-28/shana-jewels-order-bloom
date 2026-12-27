import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";

import { UserMenu } from "@/components/user-menu";
import { useCart } from "@/lib/cart-context";

export function SiteHeader() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-8">
        <Link to="/" className="flex flex-col leading-none" aria-label="SHANA JEWELS home">
          <span className="font-display text-2xl tracking-[0.28em] sm:text-[1.7rem]">SHANA</span>
          <span className="mt-1 text-[0.6rem] tracking-[0.55em] text-gold-deep">JEWELS</span>
        </Link>
        <nav className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] sm:gap-9 sm:tracking-[0.22em]">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
          >
            Home
          </Link>
          <Link
            to="/cart"
            className="relative flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <ShoppingBag className="size-5" strokeWidth={1.4} />
            <span className="hidden sm:inline">Cart</span>
            <span
              data-testid="cart-count"
              className="grid h-5 min-w-5 place-items-center rounded-full bg-foreground px-1.5 text-[0.65rem] tracking-normal text-background"
            >
              {count}
            </span>
          </Link>
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
