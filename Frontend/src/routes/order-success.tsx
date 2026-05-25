import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CheckCircle2, Package } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/order-success")({
  validateSearch: (s: Record<string, unknown>) => ({ id: typeof s.id === "string" ? s.id : "" }),
  head: () => ({ meta: [{ title: "Order placed — ToyTreasure" }] }),
  component: SuccessPage,
});

function SuccessPage() {
  const { id } = Route.useSearch();
  return (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", damping: 12 }}>
          <CheckCircle2 className="mx-auto h-20 w-20 text-mint-foreground" strokeWidth={1.5} />
        </motion.div>
        <h1 className="mt-6 font-display text-3xl font-extrabold sm:text-4xl">Yay! Your order is placed 🎉</h1>
        <p className="mt-3 text-muted-foreground">Thanks for shopping with ToyTreasure. We've sent a confirmation email and you'll receive shipping updates shortly.</p>
        {id && <p className="mt-4 inline-block rounded-full bg-secondary px-4 py-1.5 text-sm font-bold">Order ID: {id}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/orders" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"><Package className="h-4 w-4" /> View my orders</Link>
          <Link to="/shop" className="inline-flex rounded-full border border-border bg-card px-5 py-3 text-sm font-bold">Keep shopping</Link>
        </div>
      </div>
    </SiteLayout>
  );
}
