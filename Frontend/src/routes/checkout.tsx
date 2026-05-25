import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CreditCard, Truck, Wallet, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { SiteLayout } from "@/components/SiteLayout";
import { useCart } from "@/context/useCart";
import { useAuth } from "@/context/AuthContext";
import { OrderService } from "@/utils/services";
import { formatCurrency } from "@/utils/format";
import type { Address } from "@/utils/types";
import api from "@/utils/axios";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — ToyTreasure" }] }),
  component: CheckoutPage,
});

// Utility to load Razorpay Checkout script dynamically
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

function CheckoutPage() {
  const { items, subtotal, shipping, discount, total, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState<Address>({
    fullName: user?.name ?? "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });
  const [payment, setPayment] = useState<"razorpay" | "cod">("razorpay");
  const [delivery, setDelivery] = useState<"standard" | "express">("standard");
  const [busy, setBusy] = useState(false);

  if (items.length === 0) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-md p-10 text-center">
          <h1 className="font-display text-2xl font-bold">Your cart is empty</h1>
          <Link to="/shop" className="mt-4 inline-block text-primary font-bold">
            Continue shopping →
          </Link>
        </div>
      </SiteLayout>
    );
  }

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to continue");
      navigate({ to: "/login" });
      return;
    }
    setBusy(true);

    try {
      if (payment === "razorpay") {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          toast.error("Razorpay payment gateway failed to load. Check your internet connection.");
          setBusy(false);
          return;
        }

        // 1. Create order on backend
        let orderData;
        try {
          const res = await api.post("/payments/razorpay/create-order", { amount: total });
          orderData = res.data;
        } catch (err) {
          toast.error("Failed to initialize payment order: " + (err as Error).message);
          setBusy(false);
          return;
        }

        // 2. Configure and trigger Razorpay Popup
        const options = {
          key: (import.meta.env.VITE_RAZORPAY_KEY_ID as string) || "rzp_test_SsGVQCqas4tMon",
          amount: orderData.amount,
          currency: orderData.currency,
          name: "ToyTreasure 🧸",
          description: "Premium Kids Toys E-Commerce checkout",
          image: "https://images.unsplash.com/photo-1559454403-b8fb88521f99?w=100&q=80",
          order_id: orderData.id,
          handler: async (response: any) => {
            try {
              // 3. Cryptographic verify on backend
              const verifyRes = await api.post("/payments/razorpay/verify", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              if (verifyRes.data.verified) {
                // 4. Register order in database
                const order = await OrderService.create({
                  userId: user._id,
                  userName: user.name,
                  items,
                  address,
                  paymentMethod: "razorpay",
                  paymentStatus: "paid",
                  status: "processing",
                  subtotal,
                  shipping,
                  discount,
                  total,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                });

                clear();
                toast.success("Payment verified! Order placed. 🎉");
                navigate({ to: "/order-success", search: { id: order._id } as never });
              } else {
                toast.error("Payment confirmation failed.");
              }
            } catch (error) {
              toast.error("Transaction confirmation failed: " + (error as Error).message);
            } finally {
              setBusy(false);
            }
          },
          prefill: {
            name: address.fullName,
            contact: address.phone,
            email: user.email,
          },
          notes: {
            address: `${address.line1}, ${address.city}, ${address.state} - ${address.pincode}`,
          },
          theme: {
            color: "#FF6584", // Aesthetic pink brand theme matches OKLCH style
          },
          modal: {
            ondismiss: () => {
              setBusy(false);
              toast.error("Payment cancelled.");
            },
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // COD checkout path
        const order = await OrderService.create({
          userId: user._id,
          userName: user.name,
          items,
          address,
          paymentMethod: "cod",
          paymentStatus: "pending",
          status: "processing",
          subtotal,
          shipping,
          discount,
          total,
        });

        clear();
        toast.success("Order placed successfully! 🎁");
        navigate({ to: "/order-success", search: { id: order._id } as never });
        setBusy(false);
      }
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to cart
        </Link>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">Checkout</h1>

        <form onSubmit={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <Card title="Shipping address">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full name"
                  value={address.fullName}
                  onChange={(v) => setAddress({ ...address, fullName: v })}
                  required
                />
                <Field
                  label="Phone"
                  value={address.phone}
                  onChange={(v) => setAddress({ ...address, phone: v })}
                  required
                />
                <Field
                  className="sm:col-span-2"
                  label="Address line 1"
                  value={address.line1}
                  onChange={(v) => setAddress({ ...address, line1: v })}
                  required
                />
                <Field
                  className="sm:col-span-2"
                  label="Address line 2 (optional)"
                  value={address.line2 ?? ""}
                  onChange={(v) => setAddress({ ...address, line2: v })}
                />
                <Field
                  label="City"
                  value={address.city}
                  onChange={(v) => setAddress({ ...address, city: v })}
                  required
                />
                <Field
                  label="State"
                  value={address.state}
                  onChange={(v) => setAddress({ ...address, state: v })}
                  required
                />
                <Field
                  label="Pincode"
                  value={address.pincode}
                  onChange={(v) => setAddress({ ...address, pincode: v })}
                  required
                />
                <Field
                  label="Country"
                  value={address.country}
                  onChange={(v) => setAddress({ ...address, country: v })}
                  required
                />
              </div>
            </Card>

            <Card title="Delivery">
              <div className="grid gap-3 sm:grid-cols-2">
                <Option
                  active={delivery === "standard"}
                  onClick={() => setDelivery("standard")}
                  icon={<Truck className="h-5 w-5" />}
                  title="Standard"
                  desc="3–5 business days · Free over ₹999"
                />
                <Option
                  active={delivery === "express"}
                  onClick={() => setDelivery("express")}
                  icon={<Truck className="h-5 w-5" />}
                  title="Express"
                  desc="1–2 business days · +₹99"
                />
              </div>
            </Card>

            <Card title="Payment">
              <div className="grid gap-3 sm:grid-cols-2">
                <Option
                  active={payment === "razorpay"}
                  onClick={() => setPayment("razorpay")}
                  icon={<CreditCard className="h-5 w-5" />}
                  title="Razorpay"
                  desc="Cards, UPI, Wallets, NetBanking"
                />
                <Option
                  active={payment === "cod"}
                  onClick={() => setPayment("cod")}
                  icon={<Wallet className="h-5 w-5" />}
                  title="Cash on delivery"
                  desc="Pay when your toy arrives"
                />
              </div>
            </Card>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <h3 className="font-display text-lg font-extrabold">Your order</h3>
              <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {items.map((i) => (
                  <li key={i.productId} className="flex items-center gap-3 text-sm">
                    <img
                      src={i.image}
                      alt={i.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <div className="font-bold">{i.name}</div>
                      <div className="text-xs text-muted-foreground">Qty {i.quantity}</div>
                    </div>
                    <div className="font-bold">{formatCurrency(i.price * i.quantity)}</div>
                  </li>
                ))}
              </ul>
              <div className="my-4 border-t border-border" />
              <dl className="space-y-1.5 text-sm">
                <Row k="Subtotal" v={formatCurrency(subtotal)} />
                <Row k="Shipping" v={shipping === 0 ? "Free" : formatCurrency(shipping)} />
                {discount > 0 && <Row k="Discount" v={`- ${formatCurrency(discount)}`} />}
                <div className="my-2 border-t border-border" />
                <Row k="Total" v={formatCurrency(total)} big />
              </dl>
              <button
                type="submit"
                disabled={busy}
                className="mt-5 w-full rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-pop hover:scale-[1.02] transition disabled:opacity-50 cursor-pointer"
              >
                {busy
                  ? "Processing order…"
                  : payment === "razorpay"
                    ? `Pay ${formatCurrency(total)}`
                    : "Place order"}
              </button>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                Pay securely with Razorpay checkout.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </SiteLayout>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
      <h3 className="font-display text-lg font-extrabold">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Field({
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

function Option({
  active,
  onClick,
  icon,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
        active ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/50"
      }`}
    >
      <div
        className={`grid h-10 w-10 place-items-center rounded-xl ${
          active ? "bg-primary text-primary-foreground" : "bg-secondary"
        }`}
      >
        {icon}
      </div>
      <div>
        <div className="font-bold">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </button>
  );
}

function Row({ k, v, big }: { k: string; v: string; big?: boolean }) {
  return (
    <div
      className={`flex items-center justify-between ${
        big ? "font-display text-base font-extrabold" : "text-foreground"
      }`}
    >
      <dt className="text-muted-foreground">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
