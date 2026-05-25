import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Link2, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CategoryService, UploadService } from "@/utils/services";
import { productImageLabel } from "@/utils/productImages";
import type { Category } from "@/utils/types";
import type { ProductFormType } from "@/utils/buildPayload";

/* ------------------------------------------------------------------ */
/*  Reusable form fields                                               */
/* ------------------------------------------------------------------ */

export function Field({
  label,
  value,
  onChange,
  required,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
      />
    </label>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={value > 0 ? value : ""}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        required
        className="h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
      />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/*  ProductForm                                                        */
/* ------------------------------------------------------------------ */

export function ProductForm({
  title,
  p,
  setP,
  onSubmit,
  busy,
}: {
  title: string;
  p: ProductFormType;
  setP: React.Dispatch<React.SetStateAction<ProductFormType>>;
  onSubmit: (e: React.FormEvent) => void;
  busy: boolean;
}) {
  const upd = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => setP({ ...p, [k]: v });
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const { token, isAdmin } = useAuth();

  useEffect(() => {
    CategoryService.list()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    if (!token || !isAdmin) {
      toast.error("Log in as admin to upload images");
      return;
    }
    setUploading(true);
    try {
      const urls = await UploadService.uploadImages(Array.from(files));
      upd("images", [...(p.images ?? []), ...urls]);
      toast.success(`${urls.length} image${urls.length > 1 ? "s" : ""} added`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    try {
      new URL(url);
      upd("images", [...(p.images ?? []), url]);
      setImageUrl("");
      toast.success("Image URL added");
    } catch {
      toast.error("Enter a valid image URL (https://…)");
    }
  };

  const removeImg = (i: number) =>
    upd(
      "images",
      (p.images ?? []).filter((_, idx) => idx !== i),
    );

  const replaceImg = async (i: number, file: File) => {
    if (!token || !isAdmin) {
      toast.error("Log in as admin to upload images");
      return;
    }
    setUploading(true);
    try {
      const url = await UploadService.uploadImage(file);
      upd(
        "images",
        p.images.map((u, idx) => (idx === i ? url : u)),
      );
      toast.success("Image replaced");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Upload images or paste URLs · Backend must be running on port 5000
      </p>
      <form onSubmit={onSubmit} className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft">
          <Field label="Product name" value={p.name} onChange={(v) => upd("name", v)} required />
          <Field label="Brand" value={p.brand} onChange={(v) => upd("brand", v)} required />
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Description
            </span>
            <textarea
              rows={3}
              value={p.description}
              onChange={(e) => upd("description", e.target.value)}
              required
              placeholder="Short summary for shoppers"
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Details / specifications
            </span>
            <textarea
              rows={4}
              value={p.specifications ?? ""}
              onChange={(e) => upd("specifications", e.target.value)}
              placeholder="Materials, dimensions, age suitability…"
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </label>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Images ({p.images?.length ?? 0})
              </span>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold hover:bg-secondary/80 disabled:opacity-50"
              >
                <ImagePlus className="h-3.5 w-3.5" /> {uploading ? "Uploading…" : "Upload files"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => onFiles(e.target.files)}
              />
            </div>

            <div className="mb-3 flex gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste image URL (https://…)"
                className="h-10 min-w-0 flex-1 rounded-2xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-bold hover:bg-secondary"
              >
                <Link2 className="h-3.5 w-3.5" /> Add URL
              </button>
            </div>

            {!p.images?.length ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="grid w-full place-items-center gap-2 rounded-2xl border-2 border-dashed border-border bg-background py-10 text-sm text-muted-foreground hover:border-primary disabled:opacity-50"
              >
                <ImagePlus className="h-6 w-6" />
                <span>Upload or paste image URLs above</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {p.images.map((src, i) => (
                  <div
                    key={`${src}-${i}`}
                    className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-background"
                  >
                    <img
                      src={src}
                      alt={`${productImageLabel(i)} view`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-foreground/70 px-2 py-0.5 text-[10px] font-bold text-background">
                      {productImageLabel(i)}
                    </span>
                    <div className="absolute inset-x-2 bottom-2 flex items-center justify-between opacity-0 transition group-hover:opacity-100">
                      <label className="cursor-pointer rounded-full bg-background/95 px-2 py-1 text-[10px] font-bold">
                        Replace
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && replaceImg(i, e.target.files[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removeImg(i)}
                        className="grid h-7 w-7 place-items-center rounded-full bg-destructive text-destructive-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Category
              </span>
              <select
                value={p.category}
                onChange={(e) => upd("category", e.target.value)}
                className="h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
              >
                {(categories.length ? categories : [{ slug: p.category, name: p.category }]).map(
                  (c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ),
                )}
              </select>
            </label>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <NumberField
                label="Sale price (₹)"
                value={p.price}
                min={1}
                onChange={(v) => upd("price", v)}
              />
              <NumberField
                label="Original / MRP (₹)"
                value={p.mrp}
                min={1}
                onChange={(v) => upd("mrp", v)}
              />
              <NumberField
                label="Stock"
                value={p.stock}
                min={0}
                onChange={(v) => upd("stock", v)}
              />
              <NumberField
                label="Rating"
                value={p.rating}
                step={0.1}
                min={0}
                max={5}
                onChange={(v) => upd("rating", v)}
              />
            </div>
            {p.mrp > p.price && p.price > 0 && (
              <p className="mt-3 text-xs font-bold text-primary">
                Discount: {Math.round(((p.mrp - p.price) / p.mrp) * 100)}% off
              </p>
            )}
            <Field
              label="Age range"
              value={p.ageRange}
              onChange={(v) => upd("ageRange", v)}
              className="mt-4"
            />
          </div>
          <button
            type="submit"
            disabled={busy || uploading}
            className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground shadow-pop hover:scale-[1.02] transition disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}
