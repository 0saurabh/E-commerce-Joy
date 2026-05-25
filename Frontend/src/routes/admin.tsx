import { createFileRoute, Link, Outlet, useNavigate, useRouterState, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, Package, FolderTree, ShoppingCart, Users, BarChart3, Plus, Menu, X, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — ToyTreasure" }] }),
  component: AdminLayout,
});

const nav: { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/products/add", label: "Add Product", icon: Plus },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

function AdminLayout() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) { navigate({ to: "/login" }); return; }
    if (!isAdmin) { toast.error("Admin access required"); navigate({ to: "/" }); }
  }, [user, isAdmin, navigate]);
  useEffect(() => setOpen(false), [pathname]);

  if (!user || !isAdmin) return null;

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 transform border-r border-border bg-background transition-transform lg:relative lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      )}>
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-playful text-lg">🧸</span>
            <span className="font-display text-base font-extrabold">Toy<span className="text-primary">Admin</span></span>
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {nav.map((n) => {
            const Icon = n.icon;
            return (
              <Link key={n.to} to={n.to as any} activeOptions={{ exact: n.exact ?? false }}
                className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-foreground/70 hover:bg-secondary"
                activeProps={{ className: "bg-primary text-primary-foreground shadow-soft" }}>
                <Icon className="h-4 w-4" />{n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto absolute bottom-4 left-3 right-3">
          <Link to="/" className="flex items-center gap-2 rounded-2xl border border-border px-3 py-2 text-xs font-bold text-muted-foreground hover:bg-secondary">
            <ArrowLeft className="h-4 w-4" /> Back to store
          </Link>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur lg:px-8">
          <button onClick={() => setOpen(true)} className="lg:hidden grid h-10 w-10 place-items-center rounded-xl border border-border"><Menu className="h-5 w-5" /></button>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-bold">{user.name}</div>
              <div className="text-xs text-muted-foreground">Administrator</div>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-playful font-display text-sm font-extrabold">{user.name[0]}</div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export { Route as adminRoute };
export const RouteExport = Route;

// Re-export a helper so child routes can throw if non-admin (server-side guard pattern)
export async function ensureAdmin() {
  if (typeof window === "undefined") return;
  const raw = localStorage.getItem("toytreasure.user");
  if (!raw) throw redirect({ to: "/login" });
  const u = JSON.parse(raw);
  if (u.role !== "admin") throw redirect({ to: "/" });
}
