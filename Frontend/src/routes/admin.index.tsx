import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Package, ShoppingCart, Users as UsersIcon, IndianRupee, TrendingUp } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Line, LineChart } from "recharts";
import { ProductService, OrderService, UserService } from "@/utils/services";
import type { Order, Product, User } from "@/utils/types";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    ProductService.list({ pageSize: 100 }).then((r) => setProducts(r.items));
    OrderService.list().then(setOrders);
    UserService.list().then(setUsers);
  }, []);

  const revenue = orders.reduce((s, o) => s + o.total, 0);

  const salesData = [
    { day: "Mon", sales: 1200 }, { day: "Tue", sales: 1800 }, { day: "Wed", sales: 1500 },
    { day: "Thu", sales: 2200 }, { day: "Fri", sales: 2800 }, { day: "Sat", sales: 3400 }, { day: "Sun", sales: 2600 },
  ];
  const catData = ["plush", "blocks", "educational", "outdoor", "dolls", "vehicles"].map((c) => ({
    name: c, count: products.filter((p) => p.category === c).length,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">A snapshot of your store today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<IndianRupee className="h-5 w-5" />} label="Revenue" value={formatCurrency(revenue)} delta="+12%" tone="mint" />
        <Stat icon={<ShoppingCart className="h-5 w-5" />} label="Orders" value={orders.length.toString()} delta="+5" tone="sky" />
        <Stat icon={<Package className="h-5 w-5" />} label="Products" value={products.length.toString()} delta="+2" tone="sunny" />
        <Stat icon={<UsersIcon className="h-5 w-5" />} label="Users" value={users.length.toString()} delta="+1" tone="blush" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-5 shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display font-extrabold">Sales this week</h3>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-mint-foreground"><TrendingUp className="h-3.5 w-3.5" /> +18%</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
                <Line type="monotone" dataKey="sales" stroke="oklch(0.78 0.14 230)" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
          <h3 className="mb-3 font-display font-extrabold">Top categories</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" fill="oklch(0.84 0.09 0)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
        <h3 className="mb-3 font-display font-extrabold">Recent orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="py-2">Order</th><th>Customer</th><th>Date</th><th>Status</th><th className="text-right">Total</th></tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((o) => (
                <tr key={o._id} className="border-t border-border">
                  <td className="py-3 font-bold">#{o._id}</td>
                  <td>{o.userName}</td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold">{o.status}</span></td>
                  <td className="text-right font-bold">{formatCurrency(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, delta, tone }: { icon: React.ReactNode; label: string; value: string; delta: string; tone: "mint" | "sky" | "sunny" | "blush" }) {
  const tones = { mint: "bg-mint text-mint-foreground", sky: "bg-sky text-sky-foreground", sunny: "bg-sunny text-sunny-foreground", blush: "bg-blush text-blush-foreground" };
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}>{icon}</span>
        <span className="text-xs font-bold text-mint-foreground">{delta}</span>
      </div>
      <div className="mt-3 font-display text-2xl font-extrabold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
