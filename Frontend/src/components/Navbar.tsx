import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronDown, LogOut, Package, LayoutDashboard } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/context/useCart";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { categories } from "@/utils/mockData";
import { cn } from "@/lib/utils";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/categories", label: "Categories" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showCats, setShowCats] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUser(false);
      if (catRef.current && !catRef.current.contains(e.target as Node)) setShowCats(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/shop", search: { q: search || undefined } as never });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 md:h-20 lg:px-8">
        <button className="grid h-10 w-10 place-items-center rounded-xl border border-border md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-playful text-xl shadow-soft">🧸</span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Toy<span className="text-primary">Treasure</span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="rounded-full px-3 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
          <div className="relative" ref={catRef}>
            <button
              onClick={() => setShowCats((s) => !s)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-foreground/80 hover:bg-secondary"
            >
              Browse <ChevronDown className="h-4 w-4" />
            </button>
            <AnimatePresence>
              {showCats && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-border bg-popover p-2 shadow-pop"
                >
                  <div className="grid grid-cols-2 gap-1">
                    {categories.map((c) => (
                      <Link
                        key={c._id}
                        to="/shop"
                        search={{ category: c.slug } as never}
                        className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-secondary"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden flex-1 max-w-md lg:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for toys, brands, ages..."
              className="h-11 w-full rounded-full border border-border bg-secondary/60 pl-10 pr-4 text-sm outline-none transition-shadow focus:bg-background focus:shadow-soft"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <IconButton to="/wishlist" count={wishCount} label="Wishlist">
            <Heart className="h-5 w-5" />
          </IconButton>
          <IconButton to="/cart" count={cartCount} label="Cart">
            <ShoppingBag className="h-5 w-5" />
          </IconButton>

          <div className="relative" ref={userRef}>
            <button
              onClick={() => setShowUser((s) => !s)}
              className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-foreground hover:bg-secondary/80"
              aria-label="Account"
            >
              <User className="h-5 w-5" />
            </button>
            <AnimatePresence>
              {showUser && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-border bg-popover p-2 shadow-pop"
                >
                  {isAuthenticated ? (
                    <>
                      <div className="px-3 py-2">
                        <div className="text-sm font-bold">{user?.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{user?.email}</div>
                      </div>
                      <MenuLink to="/profile" icon={<User className="h-4 w-4" />}>Profile</MenuLink>
                      <MenuLink to="/orders" icon={<Package className="h-4 w-4" />}>My Orders</MenuLink>
                      {isAdmin && <MenuLink to="/admin" icon={<LayoutDashboard className="h-4 w-4" />}>Admin Dashboard</MenuLink>}
                      <button
                        onClick={() => { logout(); setShowUser(false); }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-destructive hover:bg-secondary"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <MenuLink to="/login" icon={<User className="h-4 w-4" />}>Login</MenuLink>
                      <MenuLink to="/register" icon={<User className="h-4 w-4" />}>Create account</MenuLink>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile search */}
      <form onSubmit={submitSearch} className="mx-auto block max-w-7xl px-4 pb-3 lg:hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search toys..."
            className="h-11 w-full rounded-full border border-border bg-secondary/60 pl-10 pr-4 text-sm outline-none focus:bg-background"
          />
        </div>
      </form>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/40 md:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: -320 }} animate={{ x: 0 }} exit={{ x: -320 }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-80 max-w-[85vw] bg-background p-6 shadow-pop"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-extrabold">Menu</span>
                <button onClick={() => setOpen(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-secondary">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {navLinks.map((l) => (
                  <Link key={l.to} to={l.to} className="rounded-xl px-3 py-3 text-base font-semibold hover:bg-secondary">{l.label}</Link>
                ))}
                <div className="mt-2 border-t border-border pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground px-3">Categories</div>
                {categories.map((c) => (
                  <Link key={c._id} to="/shop" search={{ category: c.slug } as never} className="rounded-xl px-3 py-2 text-sm hover:bg-secondary">{c.name}</Link>
                ))}
              </nav>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function IconButton({ to, count, label, children }: { to: string; count: number; label: string; children: React.ReactNode }) {
  return (
    <Link to={to} aria-label={label} className="relative grid h-10 w-10 place-items-center rounded-full bg-secondary hover:bg-secondary/80">
      {children}
      {count > 0 && (
        <span className={cn(
          "absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-blush px-1 text-[10px] font-bold text-blush-foreground shadow"
        )}>{count}</span>
      )}
    </Link>
  );
}

function MenuLink({ to, icon, children }: { to: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link to={to} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-secondary">
      {icon}{children}
    </Link>
  );
}
