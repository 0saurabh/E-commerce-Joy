import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Truck, ShieldCheck, Gift, Star } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { products, categories } from "@/utils/mockData";
import heroImg from "@/assets/hero-toys.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ToyTreasure — Premium Toys for Curious Kids" },
      { name: "description", content: "Discover hand-picked premium toys for every age. Plush, blocks, RC, educational, arts and more." },
      { property: "og:image", content: heroImg },
    ],
  }),
  component: Home,
});

const featured = products.filter((p) => p.isFeatured).slice(0, 8);
const trending = products.filter((p) => p.isTrending).slice(0, 4);

function Home() {
  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="flex flex-col justify-center"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-background/70 px-3 py-1 text-xs font-bold uppercase tracking-wider text-foreground/80 shadow-soft backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-blush" /> New season · 200+ joyful toys
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight text-foreground sm:text-5xl md:text-6xl">
              Toys that spark <span className="bg-gradient-to-r from-primary to-blush bg-clip-text text-transparent">joyful imagination</span>.
            </h1>
            <p className="mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
              Premium, safe and lovingly curated playthings — from plush companions to learning sets that grow with your little one.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-pop transition hover:scale-105">
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/categories" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3.5 text-sm font-bold hover:bg-secondary">
                Browse categories
              </Link>
            </div>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-3 text-xs">
              <Trust icon={<Truck className="h-4 w-4" />} label="Free shipping ₹999+" />
              <Trust icon={<ShieldCheck className="h-4 w-4" />} label="Safety tested" />
              <Trust icon={<Gift className="h-4 w-4" />} label="Gift wrapping" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            <div className="overflow-hidden rounded-[2rem] shadow-pop ring-1 ring-border">
              <img src={heroImg} alt="Premium kids toys" width={1536} height={1024} className="h-full w-full object-cover" />
            </div>
            <motion.div
              animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4 }}
              className="absolute -bottom-4 -left-4 flex items-center gap-3 rounded-2xl bg-background p-3 pr-5 shadow-pop"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-mint-foreground">⭐</div>
              <div>
                <div className="text-sm font-bold">4.9 / 5</div>
                <div className="text-[11px] text-muted-foreground">from 12,000+ happy families</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CATEGORIES */}
      <Section title="Shop by category" subtitle="Find the perfect fit for every age and interest.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <Link
                to="/shop" search={{ category: c.slug } as never}
                className="group flex flex-col items-center justify-center gap-2 rounded-3xl border border-border bg-card p-6 text-center shadow-soft transition hover:-translate-y-1 hover:shadow-pop"
              >
                <span className={`grid h-14 w-14 place-items-center rounded-2xl text-2xl ${swatch(c.color)}`}>
                  {emojiFor(c.slug)}
                </span>
                <span className="font-display text-sm font-extrabold">{c.name}</span>
                <span className="text-xs text-muted-foreground">{products.filter(p => p.category === c.slug).length} toys</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* FEATURED */}
      <Section title="Featured toys" subtitle="Lovingly chosen by our play experts." action={<Link to="/shop" className="text-sm font-bold text-primary hover:underline">View all →</Link>}>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {featured.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      </Section>

      {/* OFFER BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-playful p-8 sm:p-12 shadow-pop">
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-background/80 px-3 py-1 text-xs font-bold backdrop-blur">🎁 Limited offer</span>
            <h3 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Festive Bundle — Save 30%
            </h3>
            <p className="mt-2 max-w-md text-sm text-foreground/80">Use code <span className="font-bold">TOY10</span> for an extra 10% off your first order.</p>
            <Link to="/shop" className="mt-5 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-bold text-background hover:scale-105 transition">
              Shop the bundle <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="absolute -right-8 -bottom-8 h-56 w-56 rounded-full bg-background/40 blur-2xl" />
        </div>
      </section>

      {/* TRENDING */}
      <Section title="Trending right now" subtitle="What other little explorers are loving.">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {trending.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      </Section>

      {/* TESTIMONIALS */}
      <Section title="Loved by parents" subtitle="Real reviews from real families.">
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-3xl border border-border bg-card p-6 shadow-soft"
            >
              <div className="flex gap-0.5 text-sunny">{Array.from({ length: 5 }).map((_, j) => <Star key={j} className="h-4 w-4 fill-current" />)}</div>
              <blockquote className="mt-3 text-sm text-foreground">"{t.quote}"</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-playful font-bold">{t.name[0]}</div>
                <div>
                  <div className="text-sm font-bold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </Section>

      {/* BRANDS */}
      <Section title="Trusted brands">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => (
            <div key={b} className="grid h-20 place-items-center rounded-2xl border border-border bg-card font-display text-sm font-extrabold text-muted-foreground transition hover:text-foreground">
              {b}
            </div>
          ))}
        </div>
      </Section>

      {/* NEWSLETTER */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-foreground p-10 text-center text-background shadow-pop">
          <h3 className="font-display text-2xl font-extrabold sm:text-3xl">Join the playroom newsletter</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-background/70">Early drops, parenting tips, and 10% off your first order.</p>
          <form className="mx-auto mt-5 flex max-w-md overflow-hidden rounded-full bg-background pr-1">
            <input type="email" placeholder="you@email.com" className="h-12 flex-1 bg-transparent px-5 text-sm text-foreground outline-none" />
            <button type="button" className="my-1 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Subscribe</button>
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}

const testimonials = [
  { name: "Priya R.", role: "Mom of 2", quote: "The plush bear is unbelievable quality. My daughter sleeps with it every night." },
  { name: "Aakash M.", role: "Dad", quote: "Fast delivery, beautifully packaged and safe materials. Going back for the building blocks." },
  { name: "Nidhi S.", role: "Aunt", quote: "Perfect gift store — wrapping is gorgeous and the kids loved every single toy." },
];
const brands = ["SoftPaws", "BrickJoy", "Skybound", "PlayWise", "DreamLand", "CraftyKids"];

function Section({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
function Trust({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <div className="flex items-center gap-1.5 rounded-full bg-background/70 px-3 py-2 font-semibold text-foreground/80 shadow-soft backdrop-blur">{icon}{label}</div>;
}
function swatch(c: string) {
  return c === "sunny" ? "bg-sunny" : c === "sky" ? "bg-sky" : c === "blush" ? "bg-blush" : "bg-mint";
}
function emojiFor(slug: string) {
  return { plush: "🧸", blocks: "🧱", educational: "🎓", outdoor: "⚽", dolls: "🪆", vehicles: "🚗", puzzles: "🧩", arts: "🎨" }[slug] ?? "🎁";
}
