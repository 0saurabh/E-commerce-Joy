import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — ToyTreasure" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!isAuthenticated) navigate({ to: "/login" }); }, [isAuthenticated, navigate]);
  if (!user) return null;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold">My profile</h1>
        <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-playful font-display text-2xl font-extrabold">{user.name[0]}</div>
            <div>
              <div className="font-display text-xl font-extrabold">{user.name}</div>
              <div className="text-sm text-muted-foreground">{user.email}</div>
              <span className="mt-1 inline-block rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-mint-foreground">{user.role}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link to="/orders" className="rounded-3xl border border-border bg-card p-5 shadow-soft hover:-translate-y-0.5 hover:shadow-pop transition">
            <div className="font-display font-extrabold">My orders</div>
            <div className="text-sm text-muted-foreground">Track and review your past orders.</div>
          </Link>
          <Link to="/wishlist" className="rounded-3xl border border-border bg-card p-5 shadow-soft hover:-translate-y-0.5 hover:shadow-pop transition">
            <div className="font-display font-extrabold">My wishlist</div>
            <div className="text-sm text-muted-foreground">Toys you've saved for later.</div>
          </Link>
        </div>

        <button onClick={logout} className="mt-8 rounded-full border border-destructive/30 bg-card px-5 py-2.5 text-sm font-bold text-destructive hover:bg-destructive/10">
          Logout
        </button>
      </div>
    </SiteLayout>
  );
}
