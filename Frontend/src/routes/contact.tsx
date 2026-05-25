import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — ToyTreasure" }] }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <SiteLayout>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold">Let's chat 👋</h1>
          <p className="mt-2 text-muted-foreground">We usually reply in under 24 hours.</p>
          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex items-center gap-3"><Mail className="h-5 w-5 text-primary" /> hello@toytreasure.shop</li>
            <li className="flex items-center gap-3"><Phone className="h-5 w-5 text-primary" /> +91 99999 99999</li>
            <li className="flex items-center gap-3"><MapPin className="h-5 w-5 text-primary" /> Mumbai · India</li>
          </ul>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); toast.success("Message sent! We'll reply soon."); }} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <div className="space-y-4">
            <Field label="Your name" />
            <Field label="Email" type="email" />
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">Message</span>
              <textarea required rows={5} className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
            </label>
            <button className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground shadow-pop hover:scale-[1.02] transition">{sent ? "Sent ✓" : "Send message"}</button>
          </div>
        </form>
      </div>
    </SiteLayout>
  );
}
function Field({ label, type = "text" }: { label: string; type?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</span>
      <input required type={type} className="h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-primary" />
    </label>
  );
}
