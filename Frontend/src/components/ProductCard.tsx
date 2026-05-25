import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Heart, Star, ShoppingCart } from "lucide-react";
import type { Product } from "@/utils/types";
import { useCart } from "@/context/useCart";
import { useWishlist } from "@/context/WishlistContext";
import { formatCurrency } from "@/utils/format";
import { cn } from "@/lib/utils";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add } = useCart();
  const { toggle, has } = useWishlist();
  const liked = has(product._id);
  const outOfStock = product.stock === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-pop"
    >
      <Link to="/product/$id" params={{ id: product._id }} className="relative block aspect-square overflow-hidden bg-muted">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {product.discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-blush px-3 py-1 text-xs font-bold text-blush-foreground shadow">
            -{product.discount}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-foreground/80 px-3 py-1 text-xs font-bold text-background">
            Sold out
          </span>
        )}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); toggle(product); }}
          aria-label="Toggle wishlist"
          className={cn(
            "absolute right-3 bottom-3 grid h-10 w-10 place-items-center rounded-full bg-background/90 shadow transition-all hover:scale-110",
            liked && "text-blush",
          )}
        >
          <Heart className={cn("h-5 w-5", liked && "fill-current")} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{product.brand} · {product.ageRange}</span>
        <Link to="/product/$id" params={{ id: product._id }} className="line-clamp-2 font-display text-base font-bold text-foreground hover:text-primary">
          {product.name}
        </Link>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-sunny text-sunny" />
          <span className="font-semibold text-foreground">{product.rating}</span>
          <span>· {product.numReviews} reviews</span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <div className="font-display text-xl font-bold text-foreground">{formatCurrency(product.price)}</div>
            {product.mrp > product.price && (
              <div className="text-xs text-muted-foreground line-through">{formatCurrency(product.mrp)}</div>
            )}
          </div>
          <button
            onClick={() => !outOfStock && add(product)}
            disabled={outOfStock}
            aria-label="Add to cart"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-sm font-bold text-primary-foreground shadow-soft transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="aspect-square animate-pulse bg-muted" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="mt-3 flex items-center justify-between">
          <div className="h-6 w-16 animate-pulse rounded bg-muted" />
          <div className="h-9 w-20 animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}
