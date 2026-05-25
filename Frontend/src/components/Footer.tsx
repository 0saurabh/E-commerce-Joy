import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Twitter, Youtube, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-playful text-xl">🧸</span>
              <span className="font-display text-xl font-extrabold">Toy<span className="text-primary">Treasure</span></span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              Hand-picked, safe and joyful toys for every age. Crafted to spark curiosity and bring families together.
            </p>
            <div className="mt-5 flex gap-2">
              {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" aria-label="social" className="grid h-9 w-9 place-items-center rounded-full bg-background shadow-soft transition-transform hover:scale-110">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <FooterCol title="Shop">
            <FooterLink to="/shop">All Toys</FooterLink>
            <FooterLink to="/categories">Categories</FooterLink>
            <FooterLink to="/wishlist">Wishlist</FooterLink>
            <FooterLink to="/cart">Cart</FooterLink>
          </FooterCol>

          <FooterCol title="Company">
            <FooterLink to="/about">About</FooterLink>
            <FooterLink to="/contact">Contact</FooterLink>
            <FooterLink to="/orders">My Orders</FooterLink>
            <FooterLink to="/profile">Profile</FooterLink>
          </FooterCol>

          <FooterCol title="Stay in the loop">
            <p className="text-sm text-muted-foreground">Get 10% off your first order. Use code <span className="font-bold text-foreground">TOY10</span>.</p>
            <form className="mt-3 flex overflow-hidden rounded-full border border-border bg-background pr-1">
              <div className="grid w-10 place-items-center text-muted-foreground"><Mail className="h-4 w-4" /></div>
              <input type="email" placeholder="you@email.com" className="h-10 flex-1 bg-transparent text-sm outline-none" />
              <button type="button" className="rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground">Subscribe</button>
            </form>
          </FooterCol>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} ToyTreasure. All rights reserved.</p>
          <p>Made with ❤️ for tiny humans.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="font-display text-sm font-extrabold uppercase tracking-wide">{title}</h4>
      <div className="mt-4 flex flex-col gap-2 text-sm">{children}</div>
    </div>
  );
}
function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return <Link to={to} className="text-muted-foreground hover:text-foreground">{children}</Link>;
}
