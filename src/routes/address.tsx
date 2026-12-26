import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, ShoppingBag } from "lucide-react";

import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addressSchema, formatINR, toOrderItems, type AddressValues } from "@/lib/cart";
import { useCart } from "@/lib/cart-context";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/address")({
  head: () => ({
    meta: [
      { title: "Delivery Address — SHANA JEWELS" },
      { name: "description", content: "Enter your delivery address to place your order." },
      { property: "og:title", content: "Delivery Address — SHANA JEWELS" },
      { property: "og:description", content: "Enter your delivery address to place your order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AddressPage,
});

type FieldName = keyof AddressValues;
type FieldErrors = Partial<Record<FieldName, string>>;

const EMPTY: AddressValues = { fullName: "", phone: "", address: "", city: "", pincode: "" };

function AddressPage() {
  const { items, total, ready, clear } = useCart();
  const [values, setValues] = useState<AddressValues>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const update = (field: FieldName, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => {
      const next = { ...e };
      delete next[field];
      return next;
    });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const parsed = addressSchema.safeParse(values);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && field in EMPTY && next[field as FieldName] === undefined) {
          next[field as FieldName] = issue.message;
        }
      }
      setErrors(next);
      return;
    }
    if (items.length === 0) {
      setSubmitError("Your cart is empty. Add a piece before placing an order.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await getSupabase().rpc("place_order", {
        p_name: parsed.data.fullName,
        p_phone: parsed.data.phone,
        p_address: parsed.data.address,
        p_city: parsed.data.city,
        p_pincode: parsed.data.pincode,
        p_items: toOrderItems(items),
      });
      if (error) throw new Error(error.message);
      if (typeof data !== "string" || data === "") {
        throw new Error("The order was not confirmed. Please try again.");
      }
      setOrderId(data);
      clear();
      setValues(EMPTY);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "We couldn't place your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="text-center">
        <p className="eyebrow">Almost There</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">Delivery Address</h1>
      </div>

      {orderId !== null ? (
        <div
          role="status"
          className="mx-auto mt-12 flex max-w-lg flex-col items-center border border-gold bg-card px-8 py-14 text-center shadow-soft"
        >
          <CheckCircle2 className="size-12 text-gold-deep" strokeWidth={1} aria-hidden />
          <h2 className="mt-5 text-3xl">Thank you — your order is placed</h2>
          <p className="mt-3 text-sm text-muted-foreground">Your order ID</p>
          <p
            data-testid="order-id"
            className="mt-2 w-full break-all border border-border bg-cream px-4 py-3 font-mono text-sm"
          >
            {orderId}
          </p>
          <Button asChild className="mt-8 h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]">
            <Link to="/">Return Home</Link>
          </Button>
        </div>
      ) : !ready ? (
        <div role="status" aria-label="Loading" className="mt-12 h-40 animate-pulse bg-muted" />
      ) : items.length === 0 ? (
        <div className="mx-auto mt-12 flex max-w-md flex-col items-center border border-border bg-card px-8 py-14 text-center shadow-soft">
          <ShoppingBag className="size-10 text-gold" strokeWidth={1} aria-hidden />
          <h2 className="mt-5 text-3xl">Your cart is empty</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Add a piece to your cart before entering a delivery address.
          </p>
          <Button asChild className="mt-8 h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]">
            <Link to="/">Return Home</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <form noValidate onSubmit={(e) => void onSubmit(e)} className="space-y-5">
            <Field label="Full name" id="fullName" error={errors.fullName}>
              <Input
                id="fullName"
                autoComplete="name"
                maxLength={100}
                value={values.fullName}
                aria-invalid={errors.fullName !== undefined}
                onChange={(e) => update("fullName", e.target.value)}
                className="h-11 rounded-none bg-card"
              />
            </Field>
            <Field label="Phone number" id="phone" error={errors.phone}>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={values.phone}
                aria-invalid={errors.phone !== undefined}
                onChange={(e) => update("phone", e.target.value.replace(/\D/g, ""))}
                className="h-11 rounded-none bg-card"
              />
            </Field>
            <Field label="Full delivery address" id="address" error={errors.address}>
              <Textarea
                id="address"
                rows={3}
                autoComplete="street-address"
                maxLength={300}
                value={values.address}
                aria-invalid={errors.address !== undefined}
                onChange={(e) => update("address", e.target.value)}
                className="rounded-none bg-card"
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="City" id="city" error={errors.city}>
                <Input
                  id="city"
                  autoComplete="address-level2"
                  maxLength={60}
                  value={values.city}
                  aria-invalid={errors.city !== undefined}
                  onChange={(e) => update("city", e.target.value)}
                  className="h-11 rounded-none bg-card"
                />
              </Field>
              <Field label="PIN code" id="pincode" error={errors.pincode}>
                <Input
                  id="pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  placeholder="6 digits"
                  value={values.pincode}
                  aria-invalid={errors.pincode !== undefined}
                  onChange={(e) => update("pincode", e.target.value.replace(/\D/g, ""))}
                  className="h-11 rounded-none bg-card"
                />
              </Field>
            </div>

            {submitError !== null && (
              <p
                role="alert"
                className="border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                {submitError} Your cart has been kept.
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]"
              >
                <Link to="/">Return Home</Link>
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="h-11 rounded-none px-8 text-xs uppercase tracking-[0.22em]"
              >
                {submitting && <Loader2 className="animate-spin" />}
                {submitting ? "Placing Order…" : "Place Order"}
              </Button>
            </div>
          </form>

          <aside className="h-fit border border-border bg-card p-6 shadow-soft">
            <h2 className="text-2xl">Order Summary</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {items.map((item) => (
                <li key={item.id} className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3">
                  <ProductImage src={item.image_url} alt={item.name} className="aspect-square" />
                  <span className="min-w-0 truncate">
                    {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
                  </span>
                  <span className="tabular-nums">{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="hairline my-5" />
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.22em]">Total</span>
              <span className="font-display text-3xl tabular-nums">{formatINR(total)}</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </Label>
      {children}
      {error !== undefined && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
