"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@queue.local");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-[linear-gradient(160deg,#ecfdf5,#f8fafc)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10">
        <Link href="/" className="mb-6 text-sm font-semibold text-[var(--brand)]">
          ← CareQueue
        </Link>
        <form onSubmit={onSubmit} className="surface animate-slide-up p-8 shadow-sm">
          <h1 className="text-3xl font-bold tracking-tight">Staff login</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Admin and support managers only
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {error}
            </div>
          )}

          <label className="mt-6 block text-sm font-semibold">Email</label>
          <input
            className="field mt-1"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="mt-4 block text-sm font-semibold">Password</label>
          <input
            className="field mt-1"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="btn btn-primary mt-6 w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="mt-4 text-xs text-[var(--muted)]">
            Demo: admin@queue.local / admin123 · manager@queue.local / manager123
          </p>
        </form>
      </div>
      <SiteFooter />
    </main>
  );
}
