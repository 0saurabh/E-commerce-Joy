import { createFileRoute } from "@tanstack/react-router";
import { Heart, ShieldCheck, Sparkles } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — ToyTreasure" },
      { name: "description", content: "Our story and what we stand for." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <SiteLayout>
      <section className="bg-gradient-hero">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
            Toys that build childhood memories.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Founded by parents, ToyTreasure is a curated home for premium, safe and joyful toys that
            grow with your little one.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6 lg:px-8">
        {[
          {
            icon: <Heart className="h-6 w-6" />,
            title: "Lovingly curated",
            desc: "Every toy is hand-picked by parents and play experts.",
          },
          {
            icon: <ShieldCheck className="h-6 w-6" />,
            title: "Safety first",
            desc: "Non-toxic, age-appropriate, and rigorously safety-tested.",
          },
          {
            icon: <Sparkles className="h-6 w-6" />,
            title: "Built to last",
            desc: "Premium materials that survive playroom adventures.",
          },
        ].map((v, i) => (
          <div key={i} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-playful">
              {v.icon}
            </div>
            <h3 className="mt-4 font-display text-lg font-extrabold">{v.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
