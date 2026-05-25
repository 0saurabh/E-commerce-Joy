import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState } from "@/components/EmptyState";
import { useWishlist } from "@/context/WishlistContext";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — ToyTreasure" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const { items } = useWishlist();
  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Your wishlist</h1>
        <p className="mt-1 text-muted-foreground">{items.length} saved {items.length === 1 ? "toy" : "toys"}</p>
        <div className="mt-8">
          {items.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-7 w-7" />}
              title="Nothing saved yet"
              description="Tap the heart on any toy to save it for later."
              action={<Link to="/shop" className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Browse toys</Link>}
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
