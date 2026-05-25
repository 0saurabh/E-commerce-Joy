import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { ProductService } from "@/utils/services";
import { buildPayload } from "@/utils/buildPayload";
import type { ProductFormType } from "@/utils/buildPayload";
import { ProductForm } from "@/components/ProductForm";

export const Route = createFileRoute("/admin/products/add")({
  component: AddProduct,
});

const empty: ProductFormType = {
  name: "",
  slug: "",
  description: "",
  specifications: "",
  price: 0,
  mrp: 0,
  discount: 0,
  rating: 4.5,
  numReviews: 0,
  stock: 10,
  images: [],
  category: "plush",
  ageRange: "3+ yrs",
  brand: "ToyTreasure",
  tags: [],
};

function AddProduct() {
  const [p, setP] = useState<ProductFormType>({ ...empty });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { user, isAdmin, token } = useAuth();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token || !isAdmin) {
      toast.error("Log in as admin first (admin@toy.dev / ChangeMe123!)");
      return;
    }
    if (!p.name.trim()) {
      toast.error("Enter a product name");
      return;
    }
    if (!p.description.trim()) {
      toast.error("Enter a description");
      return;
    }
    if (!p.images?.length) {
      toast.error("Add at least one image (upload or paste a URL)");
      return;
    }
    if (p.price <= 0) {
      toast.error("Enter a valid sale price");
      return;
    }
    if (p.mrp <= 0) {
      toast.error("Enter a valid original price (MRP)");
      return;
    }
    if (p.mrp < p.price) {
      toast.error("Original price must be ≥ sale price");
      return;
    }

    setBusy(true);
    try {
      await ProductService.create(buildPayload(p));
      toast.success("Product created");
      navigate({ to: "/admin/products" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
        <h1 className="font-display text-2xl font-extrabold">Admin login required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Use <strong>admin@toy.dev</strong> / <strong>ChangeMe123!</strong> to add products.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground"
        >
          Go to login
        </Link>
      </div>
    );
  }

  return <ProductForm title="Add product" p={p} setP={setP} onSubmit={submit} busy={busy} />;
}
