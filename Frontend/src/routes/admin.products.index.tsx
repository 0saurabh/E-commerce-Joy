import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { ProductService } from "@/utils/services";
import type { Product } from "@/utils/types";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/admin/products/")({
  component: AdminProducts,
});

function AdminProducts() {
  const [items, setItems] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const load = () => ProductService.list({ pageSize: 100, q }).then((r) => setItems(r.items));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [q]);

  const onDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await ProductService.remove(id);
    toast.success("Product deleted");
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Products</h1>
          <p className="text-sm text-muted-foreground">{items.length} total</p>
        </div>
        <Link to="/admin/products/add" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-soft hover:scale-105 transition">
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, brand…" className="h-11 w-full max-w-sm rounded-full border border-border bg-card px-4 text-sm outline-none focus:border-primary" />

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Rating</th>
                <th className="text-right pr-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id} className="border-t border-border">
                  <td className="px-4 py-3">
                     <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt={p.name} className="h-12 w-12 rounded-xl object-cover" />
                      <div>
                        <div className="font-bold">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="capitalize">{p.category}</td>
                  <td className="font-bold">{formatCurrency(p.price)}</td>
                  <td>{p.stock === 0 ? <span className="text-destructive font-bold">Out</span> : p.stock}</td>
                  <td>{p.rating}★</td>
                  <td className="pr-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link to="/admin/products/edit/$id" params={{ id: p._id }} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary" aria-label="Edit"><Edit className="h-4 w-4" /></Link>
                      <button onClick={() => onDelete(p._id)} className="grid h-9 w-9 place-items-center rounded-full text-destructive hover:bg-destructive/10" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
