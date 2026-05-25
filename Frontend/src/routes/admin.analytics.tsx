import { createFileRoute } from "@tanstack/react-router";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

export const Route = createFileRoute("/admin/analytics")({
  component: Analytics,
});

const traffic = Array.from({ length: 12 }).map((_, i) => ({ m: ["J","F","M","A","M","J","J","A","S","O","N","D"][i], visits: 800 + Math.round(Math.random() * 1800) }));
const pie = [
  { name: "Plush", value: 32, fill: "oklch(0.84 0.09 0)" },
  { name: "Blocks", value: 24, fill: "oklch(0.82 0.13 230)" },
  { name: "Educational", value: 18, fill: "oklch(0.88 0.09 160)" },
  { name: "Vehicles", value: 14, fill: "oklch(0.88 0.13 95)" },
  { name: "Other", value: 12, fill: "oklch(0.68 0.16 300)" },
];

function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Analytics</h1>
        <p className="text-sm text-muted-foreground">High-level performance metrics.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-5 shadow-soft">
          <h3 className="mb-3 font-display font-extrabold">Monthly traffic</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={traffic}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.82 0.13 230)" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="oklch(0.82 0.13 230)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="m" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="visits" stroke="oklch(0.78 0.14 230)" strokeWidth={3} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
          <h3 className="mb-3 font-display font-extrabold">Sales by category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pie} dataKey="value" outerRadius={90} innerRadius={50}>
                  {pie.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
