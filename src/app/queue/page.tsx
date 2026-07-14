"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";

type Ticket = {
  id: string;
  displayCode: string;
  status: string;
  category: { name: string; color: string; code: string };
  servedBy?: { name: string } | null;
};

type QueueData = {
  serving: Ticket[];
  waiting: Ticket[];
  next: Ticket | null;
  waitingCount: number;
};

export default function QueueBoardPage() {
  const [queue, setQueue] = useState<QueueData | null>(null);
  const [tab, setTab] = useState<"all" | "serving" | "waiting">("all");
  const [clock, setClock] = useState("");

  async function load() {
    const res = await fetch("/api/tickets/queue", { cache: "no-store" });
    const data = await res.json();
    setQueue(data);
  }

  useEffect(() => {
    load();
    const poll = setInterval(load, 3000);
    const tick = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    }, 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, []);

  const serving = queue?.serving ?? [];
  const waiting = queue?.waiting ?? [];
  const next = queue?.next ?? null;

  return (
    <main className="flex min-h-screen flex-col bg-[linear-gradient(145deg,#0f172a,#134e4a_55%,#0f766e)] text-white">
      <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/" className="text-sm font-semibold text-teal-200/80">
              CareQueue
            </Link>
            <h1 className="mt-1 text-4xl font-bold tracking-tight">Live queue</h1>
            <p className="mt-1 text-teal-100/80">
              Now serving and who is next — updates every few seconds
            </p>
          </div>
          <div className="font-mono text-2xl text-teal-100">{clock}</div>
        </header>

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <p className="text-sm uppercase tracking-wider text-teal-100/70">
              Now serving
            </p>
            <p className="mt-2 font-mono text-4xl font-bold">
              {serving[0]?.displayCode ?? "—"}
            </p>
            <p className="mt-1 text-sm text-teal-100/80">
              {serving[0]?.category.name ?? "Waiting for staff"}
            </p>
          </div>
          <div className="animate-pulse-soft rounded-2xl border border-orange-300/30 bg-orange-400/20 p-5">
            <p className="text-sm uppercase tracking-wider text-orange-100/80">
              Next ticket
            </p>
            <p className="mt-2 font-mono text-4xl font-bold text-orange-50">
              {next?.displayCode ?? "—"}
            </p>
            <p className="mt-1 text-sm text-orange-100/80">
              {next?.category.name ?? "Queue empty"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <p className="text-sm uppercase tracking-wider text-teal-100/70">
              Waiting
            </p>
            <p className="mt-2 font-mono text-4xl font-bold">
              {queue?.waitingCount ?? 0}
            </p>
            <p className="mt-1 text-sm text-teal-100/80">people in line</p>
          </div>
        </div>

        <div className="mb-4 flex gap-2 rounded-xl bg-black/20 p-1 w-fit">
          {(
            [
              ["all", "All"],
              ["serving", "Serving"],
              ["waiting", "Waiting / Next"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === key ? "bg-white text-slate-900" : "text-teal-50/80 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {(tab === "all" || tab === "serving") && (
            <section className="rounded-2xl border border-white/15 bg-black/20 p-5">
              <h2 className="mb-4 text-lg font-semibold">Currently serving</h2>
              <div className="space-y-3">
                {serving.length === 0 && (
                  <p className="text-teal-100/70">No ticket being served</p>
                )}
                {serving.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3"
                  >
                    <div>
                      <div className="font-mono text-2xl font-bold">{t.displayCode}</div>
                      <div className="text-sm text-teal-100/80">{t.category.name}</div>
                    </div>
                    <div className="text-right text-sm text-teal-100/80">
                      {t.servedBy?.name ?? "Desk"}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(tab === "all" || tab === "waiting") && (
            <section className="rounded-2xl border border-white/15 bg-black/20 p-5">
              <h2 className="mb-4 text-lg font-semibold">Waiting line (next first)</h2>
              <div className="space-y-2 max-h-[50vh] overflow-auto pr-1">
                {waiting.length === 0 && (
                  <p className="text-teal-100/70">No waiting tickets</p>
                )}
                {waiting.map((t, index) => (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                      index === 0
                        ? "bg-orange-400/25 ring-1 ring-orange-200/40"
                        : "bg-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm text-teal-100/60">
                        #{index + 1}
                      </span>
                      <div>
                        <div className="font-mono text-xl font-bold">{t.displayCode}</div>
                        <div className="text-sm text-teal-100/80">{t.category.name}</div>
                      </div>
                    </div>
                    {index === 0 && (
                      <span className="badge bg-orange-300 text-orange-950">NEXT</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
      <SiteFooter variant="dark" />
    </main>
  );
}
