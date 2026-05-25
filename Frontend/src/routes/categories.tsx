import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { CategoryService } from "@/utils/services";
import type { Category } from "@/utils/types";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "Categories — ToyTreasure" }] }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const [categoriesList, setCategoriesList] = useState<Category[] | null>(null);

  useEffect(() => {
    CategoryService.list()
      .then(setCategoriesList)
      .catch((err) => console.error("Error loading categories:", err));
  }, []);

  return (
    <SiteLayout>
      <section className="bg-gradient-hero">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Browse all categories</h1>
          <p className="mt-1 text-muted-foreground">Pick a vibe — there's a perfect toy in every corner.</p>
        </div>
      </section>
      
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {categoriesList === null ? (
          <div className="col-span-full py-20 text-center text-muted-foreground font-bold">
            🎒 Loading delightful categories...
          </div>
        ) : categoriesList.length === 0 ? (
          <div className="col-span-full py-20 text-center text-muted-foreground font-bold">
            🧸 No categories available.
          </div>
        ) : (
          categoriesList.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <Link
                to="/shop"
                search={{ category: c.slug } as never}
                className="group block overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition hover:-translate-y-1 hover:shadow-pop"
              >
                <div className={`aspect-[4/3] overflow-hidden ${bg(c.color)} grid place-items-center text-6xl`}>
                  <span className="transition-transform group-hover:scale-110">{emoji(c.slug)}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-extrabold">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
                  <p className="mt-2 text-xs font-bold text-primary">{c.productCount ?? 0} toys →</p>
                </div>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </SiteLayout>
  );
}

const bg = (c: string) =>
  c === "sunny" ? "bg-sunny" : c === "sky" ? "bg-sky" : c === "blush" ? "bg-blush" : "bg-mint";

const emoji = (s: string) =>
  ({
    plush: "🧸",
    blocks: "🧱",
    educational: "🎓",
    outdoor: "⚽",
    dolls: "🪆",
    vehicles: "🚗",
    puzzles: "🧩",
    arts: "🎨",
  }[s] ?? "🎁");
