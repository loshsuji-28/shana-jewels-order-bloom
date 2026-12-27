import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";

import { FeedbackSection } from "@/components/feedback-section";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { formatINR, MAX_QTY, type Product } from "@/lib/cart";
import { useCart } from "@/lib/cart-context";
import { CATEGORIES, productsQuery, type Category } from "@/lib/products";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SHANA JEWELS — Elegance in Every Detail." },
      {
        name: "description",
        content:
          "Explore the SHANA JEWELS collection of gold, platinum and silver rings, chains, necklaces, earrings and bracelets.",
      },
      { property: "og:title", content: "SHANA JEWELS — Elegance in Every Detail." },
      {
        property: "og:description",
        content: "Gold, platinum and silver jewellery, chosen with care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <Hero />
      <Collection />
      <FeedbackSection />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-cream to-background">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/40"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/30"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center sm:px-8 sm:py-36">
        <p className="eyebrow">Gold · Platinum · Silver</p>
        <h1 className="mt-6 text-5xl leading-[1.05] sm:text-7xl">
          Elegance in <em className="text-gold-deep">Every</em> Detail.
        </h1>
        <div className="hairline mt-8 w-40" />
        <p className="mt-8 max-w-xl text-base font-light leading-relaxed text-muted-foreground sm:text-lg">
          SHANA JEWELS brings together rings, chains, necklaces, earrings and bracelets in gold,
          platinum and silver — quiet, lasting pieces made to be worn every day.
        </p>
        <Button
          size="lg"
          className="mt-10 h-12 rounded-none px-10 text-xs uppercase tracking-[0.28em]"
          onClick={() =>
            document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" })
          }
        >
          Explore Collection
        </Button>
      </div>
    </section>
  );
}

function Collection() {
  const [category, setCategory] = useState<Category>("All");
  const { data, isPending, isError, error, refetch, isRefetching } = useQuery(productsQuery);

  const visible =
    category === "All"
      ? (data ?? [])
      : (data ?? []).filter((p) => p.category.toLowerCase() === category.toLowerCase());

  return (
    <section id="collection" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-20 sm:px-8">
      <div className="text-center">
        <p className="eyebrow">The Collection</p>
        <h2 className="mt-4 text-4xl sm:text-5xl">Our Jewellery</h2>
      </div>

      <div
        role="group"
        aria-label="Filter by category"
        className="mt-10 flex flex-wrap justify-center gap-2 sm:gap-3"
      >
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn(
              "cursor-pointer border px-5 py-2 text-xs uppercase tracking-[0.22em] transition-colors",
              category === c
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:border-gold-deep hover:text-foreground",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-12">
        {isPending ? (
          <div
            role="status"
            aria-label="Loading collection"
            className="grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-4"
          >
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-muted" />
                <div className="mt-4 h-4 w-2/3 bg-muted" />
                <div className="mt-2 h-3 w-1/3 bg-muted" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div role="alert" className="mx-auto max-w-md border border-border bg-card p-8 text-center">
            <h3 className="text-2xl">We couldn't load the collection</h3>
            <p className="mt-3 text-sm text-muted-foreground">{error.message}</p>
            <Button
              variant="outline"
              className="mt-6 rounded-none"
              disabled={isRefetching}
              onClick={() => void refetch()}
            >
              {isRefetching && <Loader2 className="animate-spin" />}
              Try again
            </Button>
          </div>
        ) : visible.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">
            No pieces in this category yet.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
            {visible.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { add, items } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = items.find((i) => i.id === product.id)?.quantity ?? 0;
  const atMax = inCart >= MAX_QTY;

  return (
    <article
      data-testid="product-card"
      className="group flex h-full flex-col bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <ProductImage
        src={product.image_url}
        alt={product.name}
        className="aspect-square [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105"
      />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="eyebrow">{product.category}</p>
        <h3 className="mt-2 text-xl leading-tight sm:text-2xl">{product.name}</h3>
        <p className="mt-2 text-sm tracking-wide text-foreground/80">{formatINR(product.price)}</p>
        <Button
          variant="outline"
          disabled={atMax}
          className="mt-4 w-full rounded-none border-foreground/70 text-[0.68rem] uppercase tracking-[0.2em] hover:bg-foreground hover:text-background"
          onClick={() => {
            add(product);
            setJustAdded(true);
            window.setTimeout(() => setJustAdded(false), 1200);
          }}
        >
          {atMax ? (
            "Maximum in cart"
          ) : justAdded ? (
            <>
              <Check /> Added
            </>
          ) : (
            "Add to Cart"
          )}
        </Button>
      </div>
    </article>
  );
}
