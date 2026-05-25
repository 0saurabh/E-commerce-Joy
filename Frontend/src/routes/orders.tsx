import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { EmptyState } from "@/components/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { OrderService } from "@/utils/services";
import type { Order } from "@/utils/types";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "My Orders — ToyTreasure" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => { if (!isAuthenticated) navigate({ to: "/login" }); }, [isAuthenticated, navigate]);
  useEffect(() => { if (user) OrderService.list(user._id).then(setOrders); }, [user]);

  if (!user) return null;
  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold">My orders</h1>
        <div className="mt-8 space-y-4">
          {orders === null ? (
            Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-3xl bg-muted" />)
          ) : orders.length === 0 ? (
            <EmptyState icon={<Package className="h-7 w-7" />} title="No orders yet" description="Once you place an order it'll appear here."
              action={<Link to="/shop" className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Browse toys</Link>} />
          ) : orders.map((o) => (
            <div key={o._id} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Order #{o._id}</div>
                  <div className="text-sm font-bold">{formatDate(o.createdAt)}</div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusBg(o.status)}`}>{o.status}</span>
              </div>
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {o.items.map((i) => (
                  <div key={i.productId} className="flex flex-shrink-0 items-center gap-2 rounded-2xl bg-secondary p-2 pr-3">
                    <img src={i.image} alt={i.name} className="h-12 w-12 rounded-xl object-cover" />
                    <div className="text-sm">
                      <div className="line-clamp-1 font-bold">{i.name}</div>
                      <div className="text-xs text-muted-foreground">Qty {i.quantity}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{o.items.length} items · {o.paymentMethod.toUpperCase()}</span>
                <span className="font-display text-base font-extrabold">{formatCurrency(o.total)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
function statusBg(s: Order["status"]) {
  return {
    pending: "bg-secondary text-foreground",
    processing: "bg-sky text-sky-foreground",
    shipped: "bg-sunny text-sunny-foreground",
    delivered: "bg-mint text-mint-foreground",
    cancelled: "bg-destructive/20 text-destructive",
  }[s];
}
