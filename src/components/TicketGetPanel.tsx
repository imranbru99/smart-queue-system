"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { printTicketPdf } from "@/lib/ticket-pdf";

type Category = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  color: string;
  isActive: boolean;
};

type Ticket = {
  id: string;
  displayCode: string;
  createdAt?: string;
  category: Category;
};

type Props = {
  /** Compact kiosk mode for dedicated tablet/TV tab */
  mode?: "home" | "kiosk";
};

export function TicketGetPanel({ mode = "home" }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<string | null>(null);
  const [printing, setPrinting] = useState<Ticket | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        setCategories((data.categories ?? []).filter((c: Category) => c.isActive));
      })
      .catch(() => setError("Could not load categories"))
      .finally(() => setLoading(false));
  }, []);

  async function takeTicket(categoryId: string) {
    setCreating(categoryId);
    setError("");
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      const ticket = data.ticket as Ticket;
      setPrinting(ticket);
      setCreating(null);

      await printTicketPdf({
        displayCode: ticket.displayCode,
        categoryName: ticket.category.name,
        categoryCode: ticket.category.code,
        createdAt: ticket.createdAt,
      });

      // After print → back to get-ticket home screen
      setPrinting(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create ticket");
      setCreating(null);
      setPrinting(null);
    }
  }

  if (printing) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
        <div className="surface animate-slide-up w-full max-w-md p-10 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
            Printing ticket
          </p>
          <div
            className="mt-4 animate-pulse-soft font-mono text-6xl font-bold tracking-tight"
            style={{ color: printing.category.color }}
          >
            {printing.displayCode}
          </div>
          <p className="mt-4 text-lg font-semibold">{printing.category.name}</p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Use the print dialog, then you return to the home screen automatically.
          </p>
          <button
            type="button"
            className="btn btn-secondary mt-8"
            onClick={() => setPrinting(null)}
          >
            Back to home now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {mode === "home" ? (
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--brand)]">
            Get a ticket
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">
            Choose your issue
          </h1>
          <p className="mt-2 max-w-xl text-[var(--muted)]">
            Tap a category. Your ticket PDF prints automatically — no registration.
          </p>
        </div>
      ) : (
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Take a ticket</h1>
            <p className="mt-1 text-[var(--muted)]">
              Choose a category. PDF prints, then returns to this screen.
            </p>
          </div>
          <Link href="/queue" className="btn btn-secondary shrink-0">
            Live board
          </Link>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-[var(--muted)]">Loading categories…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {categories.map((cat, i) => (
            <button
              key={cat.id}
              type="button"
              disabled={!!creating}
              onClick={() => takeTicket(cat.id)}
              className="surface animate-slide-up p-6 text-left transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div
                    className="inline-flex rounded-lg px-2.5 py-1 font-mono text-sm font-bold text-white"
                    style={{ background: cat.color }}
                  >
                    {cat.code}
                  </div>
                  <h2 className="mt-3 text-2xl font-bold">{cat.name}</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {cat.description || "Select this category"}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[var(--brand)]">
                  {creating === cat.id ? "Creating…" : "Get ticket →"}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
