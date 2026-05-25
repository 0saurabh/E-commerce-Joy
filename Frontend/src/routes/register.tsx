import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import toast from "react-hot-toast";
import { SiteLayout } from "@/components/SiteLayout";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — ToyTreasure" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await register(name, email, password); navigate({ to: "/" }); }
    catch (err) { toast.error((err as Error).message); }
  };

  return (
    <SiteLayout>
      <div className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-4 py-10">
        <div className="w-full rounded-3xl border border-border bg-card p-8 shadow-pop">
          <div className="text-center">
            <span className="grid mx-auto h-12 w-12 place-items-center rounded-2xl bg-gradient-playful text-xl">🎈</span>
            <h1 className="mt-3 font-display text-2xl font-extrabold">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">Join the ToyTreasure family.</p>
          </div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="Full name" value={name} onChange={setName} />
            <Field label="Email" type="email" value={email} onChange={setEmail} />
            <Field label="Password" type="password" value={password} onChange={setPassword} />
            <button disabled={loading} className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground shadow-pop hover:scale-[1.02] transition disabled:opacity-50">
              {loading ? "Creating…" : "Create account"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm">
            Already have an account? <Link to="/login" className="font-bold text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </SiteLayout>
  );
}
function Field({ label, type = "text", value, onChange }: { label: string; type?: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required className="h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-primary" />
    </label>
  );
}
