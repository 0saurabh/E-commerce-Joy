import type { Product } from "@/utils/types";

/** Form state type used by both Add and Edit product pages. */
export type ProductFormType = Omit<Product, "_id" | "createdAt"> & {
  _id?: string;
};

/**
 * Normalise form state into the payload shape the backend expects.
 * Works for both create (POST) and update (PUT).
 */
export function buildPayload(p: Omit<Product, "_id" | "createdAt">) {
  const slug = (p.slug || p.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
  const discount = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  return {
    name: p.name.trim(),
    slug,
    description: p.description.trim(),
    specifications: (p.specifications ?? "").trim(),
    price: Number(p.price),
    mrp: Number(p.mrp),
    discount,
    rating: Number(p.rating) || 4.5,
    numReviews: Number(p.numReviews) || 0,
    stock: Number(p.stock) || 0,
    images: p.images.filter(Boolean),
    category: p.category,
    ageRange: p.ageRange.trim(),
    brand: p.brand.trim(),
    tags: p.tags ?? [],
  };
}
