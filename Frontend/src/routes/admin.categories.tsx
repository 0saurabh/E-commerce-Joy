import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CategoryService } from "@/utils/services";
import type { Category } from "@/utils/types";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategories,
});

function AdminCategories() {
  const [categoriesList, setCategoriesList] = useState<Category[] | null>(null);

  useEffect(() => {
    CategoryService.list()
      .then(setCategoriesList)
      .catch((err) => console.error("Error loading categories in admin:", err));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold">Categories</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categoriesList === null ? (
          <div className="col-span-full py-10 text-center text-muted-foreground">
            Loading categories split...
          </div>
        ) : categoriesList.length === 0 ? (
          <div className="col-span-full py-10 text-center text-muted-foreground">
            No categories created yet.
          </div>
        ) : (
          categoriesList.map((c) => (
            <div key={c._id} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-12 w-12 place-items-center rounded-2xl text-xl ${
                    c.color === "sunny"
                      ? "bg-sunny"
                      : c.color === "sky"
                        ? "bg-sky"
                        : c.color === "blush"
                          ? "bg-blush"
                          : "bg-mint"
                  }`}
                >
                  🎁
                </span>
                <div>
                  <div className="font-display font-extrabold">{c.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {c.productCount ?? 0} products
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{c.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
