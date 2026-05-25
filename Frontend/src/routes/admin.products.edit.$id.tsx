import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { ProductService } from "@/utils/services";
import { buildPayload } from "@/utils/buildPayload";
import type { ProductFormType } from "@/utils/buildPayload";
import { ProductForm } from "@/components/ProductForm";

import type { Product } from "@/utils/types";

export const Route = createFileRoute("/admin/products/edit/$id")({
  component: EditProduct,
});

function EditProduct() {
  const { id } = Route.useParams();

  const [p, setP] = useState<ProductFormType | null>(null);

  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const data = await ProductService.get(id);

        console.log("PRODUCT DATA:", data);

        setP(data);
      } catch (err) {
        console.error(err);

        toast.error("Failed to load product");
      }
    };

    loadProduct();
  }, [id]);

  if (!p) {
    return <div className="h-40 animate-pulse rounded-3xl bg-muted" />;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("EDIT SUBMIT CLICKED");
    console.log("PRODUCT:", p);

    if (!p.images?.length) {
      toast.error("Add at least one product image");
      return;
    }

    if (p.price <= 0 || p.mrp <= 0) {
      toast.error("Enter valid sale and original prices");
      return;
    }

    setBusy(true);

    try {
      const payload = buildPayload(p);

      console.log("UPDATE PAYLOAD:", payload);

      const response = await ProductService.update(id, payload);

      console.log("UPDATE RESPONSE:", response);

      toast.success("Product updated");

      navigate({
        to: "/admin/products",
      });
    } catch (err) {
      console.error(err);

      toast.error(err instanceof Error ? err.message : "Failed to update product");
    } finally {
      setBusy(false);
    }
  };

  return <ProductForm title={`Edit · ${p.name}`} p={p} setP={setP as React.Dispatch<React.SetStateAction<ProductFormType>>} onSubmit={submit} busy={busy} />;
}
