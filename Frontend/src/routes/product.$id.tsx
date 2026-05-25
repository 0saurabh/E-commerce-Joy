import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Minus, Plus, ShoppingBag, Star, Truck, ShieldCheck, Award } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { ProductService } from "@/utils/services";
import { products as allProducts } from "@/utils/mockData";
import type { Product } from "@/utils/types";
import { useCart } from "@/context/useCart";
import { useWishlist } from "@/context/WishlistContext";
import { formatCurrency } from "@/utils/format";
import { productImageLabel } from "@/utils/productImages";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$id")({
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const { toggle, has } = useWishlist();

  useEffect(() => {
    ProductService.get(id).then(setProduct);
    setImgIdx(0);
    setQty(1);
  }, [id]);

  if (product === undefined) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-7xl p-10">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-3xl bg-muted" />
            <div className="space-y-4">
              <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-6 w-1/2 animate-pulse rounded bg-muted" />
              <div className="h-24 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      </SiteLayout>
    );
  }
  if (product === null) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-md p-10 text-center">
          <h1 className="font-display text-2xl font-bold">Toy not found</h1>
          <Link to="/shop" className="mt-4 inline-block text-primary font-bold">
            Back to shop →
          </Link>
        </div>
      </SiteLayout>
    );
  }

  const related = allProducts
    .filter((p) => p.category === product.category && p._id !== product._id)
    .slice(0, 4);
  const liked = has(product._id);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>{" "}
          ·{" "}
          <Link to="/shop" className="hover:text-foreground">
            Shop
          </Link>{" "}
          · <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Gallery — front, side, back, top & more */}
          <div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative overflow-hidden rounded-3xl bg-muted shadow-soft"
            >
              <img
                src={product.images[imgIdx]}
                alt={`${product.name} — ${productImageLabel(imgIdx)}`}
                className="aspect-square w-full object-cover"
              />
              {product.images.length > 1 && (
                <span className="absolute left-4 top-4 rounded-full bg-foreground/75 px-3 py-1 text-xs font-bold text-background">
                  {productImageLabel(imgIdx)}
                </span>
              )}
            </motion.div>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.images.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  className={cn(
                    "relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition",
                    imgIdx === i
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border hover:border-primary/50",
                  )}
                  aria-label={`View ${productImageLabel(i)}`}
                  aria-pressed={imgIdx === i}
                >
                  <img
                    src={src}
                    alt={`${product.name} ${productImageLabel(i)}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-foreground/70 py-0.5 text-center text-[9px] font-bold text-background">
                    {productImageLabel(i)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {product.brand} · {product.ageRange}
            </span>
            <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-sunny px-3 py-1 font-bold text-sunny-foreground">
                <Star className="h-3.5 w-3.5 fill-current" /> {product.rating}
              </span>
              <span className="text-muted-foreground">· {product.numReviews} reviews</span>
            </div>
            <p className="mt-5 text-muted-foreground">{product.description}</p>
            {product.specifications?.trim() && (
              <div className="mt-4 rounded-2xl border border-border bg-card p-4">
                <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  Specifications
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                  {product.specifications}
                </p>
              </div>
            )}

            <div className="mt-6 flex items-end gap-3">
              <span className="font-display text-4xl font-extrabold">
                {formatCurrency(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatCurrency(product.mrp)}
                  </span>
                  <span className="rounded-full bg-blush px-2.5 py-1 text-xs font-bold text-blush-foreground">
                    Save {product.discount}%
                  </span>
                </>
              )}
            </div>
            <p
              className={cn(
                "mt-2 text-sm font-bold",
                product.stock > 5
                  ? "text-mint-foreground"
                  : product.stock > 0
                    ? "text-sunny-foreground"
                    : "text-destructive",
              )}
            >
              {product.stock === 0
                ? "Out of stock"
                : product.stock <= 5
                  ? `Only ${product.stock} left!`
                  : "In stock"}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-border">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"
                  aria-label="Decrease"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-bold">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"
                  aria-label="Increase"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                disabled={product.stock === 0}
                onClick={() => {
                  add(product, qty);
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-pop hover:scale-[1.02] transition disabled:opacity-50 disabled:cursor-not-allowed sm:flex-none"
              >
                <ShoppingBag className="h-4 w-4" /> Add to cart
              </button>
              <button
                onClick={() => {
                  add(product, qty);
                  navigate({ to: "/checkout" });
                }}
                disabled={product.stock === 0}
                className="rounded-full border border-border bg-card px-6 py-3.5 text-sm font-bold hover:bg-secondary"
              >
                Buy now
              </button>
              <button
                onClick={() => toggle(product)}
                aria-label="Wishlist"
                className={cn(
                  "grid h-12 w-12 place-items-center rounded-full border border-border bg-card hover:bg-secondary",
                  liked && "text-blush",
                )}
              >
                <Heart className={cn("h-5 w-5", liked && "fill-current")} />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 text-xs">
              <Feature
                icon={<Truck className="h-4 w-4" />}
                title="Free shipping"
                desc="On orders ₹999+"
              />
              <Feature
                icon={<ShieldCheck className="h-4 w-4" />}
                title="Safety tested"
                desc="Non-toxic materials"
              />
              <Feature
                icon={<Award className="h-4 w-4" />}
                title="30-day returns"
                desc="Easy exchanges"
              />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-display text-2xl font-extrabold">You may also love</h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <div className="text-primary">{icon}</div>
      <div className="mt-1 font-bold">{title}</div>
      <div className="text-muted-foreground">{desc}</div>
    </div>
  );
}
