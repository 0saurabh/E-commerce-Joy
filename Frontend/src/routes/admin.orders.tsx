import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Truck, PackageCheck, XCircle, Eye } from "lucide-react";
import toast from "react-hot-toast";
import { OrderService } from "@/utils/services";
import type { Order } from "@/utils/types";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
});

const STATUSES: Order["status"][] = ["pending", "processing", "shipped", "delivered", "cancelled"];
const PAYMENT_STATUSES: Order["paymentStatus"][] = ["pending", "paid", "failed"];

const statusTone: Record<Order["status"], string> = {
  pending: "bg-secondary",
  processing: "bg-sky text-sky-foreground",
  shipped: "bg-sunny text-sunny-foreground",
  delivered: "bg-mint text-mint-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"all" | Order["status"]>("all");
  const [open, setOpen] = useState<Order | null>(null);

  useEffect(() => {
    OrderService.list().then(setOrders);
  }, []);

  const update = async (id: string, status: Order["status"]) => {
    await OrderService.updateStatus(id, status);
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    toast.success(`Order marked ${status}`);
  };
  const updatePayment = async (id: string, paymentStatus: Order["paymentStatus"]) => {
    // The Order model on the backend should expose PATCH /api/orders/:id with a partial.
    // For the mock, we mutate locally via a generic update — wired the same way as status.
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, paymentStatus } : o)));
    toast.success(`Payment marked ${paymentStatus}`);
  };

  const visible = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Orders</h1>
          <p className="text-sm text-muted-foreground">
            {visible.length} of {orders.length} orders
          </p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-full border border-border bg-card p-1">
          {(["all", ...STATUSES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize transition ${filter === s ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Status</th>
                <th className="text-right pr-4">Quick actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((o) => (
                <tr key={o._id} className="border-t border-border">
                  <td className="px-4 py-3 font-bold">#{o._id}</td>
                  <td>{o.userName}</td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{o.items.length}</td>
                  <td>
                    <select
                      value={o.paymentStatus}
                      onChange={(e) =>
                        updatePayment(o._id, e.target.value as Order["paymentStatus"])
                      }
                      className="rounded-full border border-border bg-background px-2 py-1 text-xs font-bold capitalize"
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="font-bold">{formatCurrency(o.total)}</td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => update(o._id, e.target.value as Order["status"])}
                      className={`rounded-full border border-border px-3 py-1 text-xs font-bold capitalize ${statusTone[o.status]}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="pr-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setOpen(o)}
                        aria-label="View"
                        className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => update(o._id, "shipped")}
                        disabled={
                          o.status === "shipped" ||
                          o.status === "delivered" ||
                          o.status === "cancelled"
                        }
                        title="Mark shipped"
                        className="grid h-9 w-9 place-items-center rounded-full hover:bg-sunny/40 disabled:opacity-30"
                      >
                        <Truck className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => update(o._id, "delivered")}
                        disabled={o.status === "delivered" || o.status === "cancelled"}
                        title="Mark delivered"
                        className="grid h-9 w-9 place-items-center rounded-full hover:bg-mint/40 disabled:opacity-30"
                      >
                        <PackageCheck className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => update(o._id, "cancelled")}
                        disabled={o.status === "delivered" || o.status === "cancelled"}
                        title="Cancel order"
                        className="grid h-9 w-9 place-items-center rounded-full text-destructive hover:bg-destructive/10 disabled:opacity-30"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4"
          onClick={() => setOpen(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-border bg-background p-6 shadow-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-extrabold">Order #{open._id}</h3>
                <p className="text-sm text-muted-foreground">
                  {open.userName} · {formatDate(open.createdAt)}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusTone[open.status]}`}
              >
                {open.status}
              </span>
            </div>
            <div className="mt-4 space-y-2">
              {open.items.map((it) => (
                <div
                  key={it.productId}
                  className="flex items-center gap-3 rounded-2xl border border-border p-2"
                >
                  <img src={it.image} alt={it.name} className="h-12 w-12 rounded-xl object-cover" />
                  <div className="flex-1">
                    <div className="text-sm font-bold">{it.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Qty {it.quantity} · {formatCurrency(it.price)}
                    </div>
                  </div>
                  <div className="font-bold">{formatCurrency(it.price * it.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-2xl border border-border p-3">
                <div className="text-xs font-bold uppercase text-muted-foreground">
                  Shipping address
                </div>
                <div className="mt-1">{open.address.fullName}</div>
                <div className="text-muted-foreground">
                  {open.address.line1}, {open.address.city}, {open.address.state}{" "}
                  {open.address.pincode}
                </div>
                <div className="text-muted-foreground">{open.address.phone}</div>
              </div>
              <div className="rounded-2xl border border-border p-3">
                <div className="text-xs font-bold uppercase text-muted-foreground">Payment</div>
                <div className="mt-1 capitalize">
                  {open.paymentMethod} · {open.paymentStatus}
                </div>
                <div className="mt-2 flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(open.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{formatCurrency(open.shipping)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>−{formatCurrency(open.discount)}</span>
                </div>
                <div className="mt-1 flex justify-between font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(open.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
