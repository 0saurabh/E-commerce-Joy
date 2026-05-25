import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { EmptyState } from "@/components/EmptyState";
import { useCart } from "@/context/useCart";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — ToyTreasure" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, subtotal, shipping, discount, total, coupon, applyCoupon } = useCart();
  const [code, setCode] = useState("");

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Your cart</h1>
        <p className="mt-1 text-muted-foreground">{items.length} {items.length === 1 ? "item" : "items"}</p>

        {items.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={<ShoppingBag className="h-7 w-7" />}
              title="Your cart is empty"
              description="Add some joy to your day with our hand-picked toys."
              action={<Link to="/shop" className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Start shopping</Link>}
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {items.map((it) => (
                <div key={it.productId} className="flex gap-4 rounded-3xl border border-border bg-card p-4 shadow-soft">
                  <img src={it.image} alt={it.name} className="h-24 w-24 flex-shrink-0 rounded-2xl object-cover" />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link to="/product/$id" params={{ id: it.productId }} className="font-display font-bold hover:text-primary">{it.name}</Link>
                      <button onClick={() => remove(it.productId)} aria-label="Remove" className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">{formatCurrency(it.price)} each</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-border">
                        <button onClick={() => setQty(it.productId, it.quantity - 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-8 text-center text-sm font-bold">{it.quantity}</span>
                        <button onClick={() => setQty(it.productId, it.quantity + 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="font-display font-extrabold">{formatCurrency(it.price * it.quantity)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <h3 className="font-display text-lg font-extrabold">Order summary</h3>
                <dl className="mt-4 space-y-2 text-sm">
                  <Row k="Subtotal" v={formatCurrency(subtotal)} />
                  <Row k="Shipping" v={shipping === 0 ? "Free" : formatCurrency(shipping)} />
                  {discount > 0 && <Row k={`Discount (${coupon})`} v={`- ${formatCurrency(discount)}`} accent />}
                  <div className="my-2 border-t border-border" />
                  <Row k="Total" v={formatCurrency(total)} big />
                </dl>
                <Link to="/checkout" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-pop hover:scale-[1.02] transition">
                  Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold"><Tag className="h-4 w-4" /> Have a coupon?</h3>
                <div className="mt-3 flex gap-2">
                  <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="TOY10" className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-primary" />
                  <button onClick={() => applyCoupon(code)} className="rounded-full bg-foreground px-4 text-sm font-bold text-background">Apply</button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
function Row({ k, v, big, accent }: { k: string; v: string; big?: boolean; accent?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${big ? "font-display text-base font-extrabold" : ""} ${accent ? "text-mint-foreground" : "text-foreground"}`}>
      <dt className="text-muted-foreground">{k}</dt><dd>{v}</dd>
    </div>
  );
}
