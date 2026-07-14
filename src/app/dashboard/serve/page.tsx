"use client";

import { useEffect, useState } from "react";

type Category = { id: string; name: string; color: string; code: string };
type Ticket = {
  id: string;
  displayCode: string;
  status: string;
  category: Category;
  servedBy?: { id?: string; name: string } | null;
  createdAt: string;
};

type QueueData = {
  serving: Ticket[];
  waiting: Ticket[];
  next: Ticket | null;
  waitingCount: number;
};

export default function ServePage() {
  const [queue, setQueue] = useState<QueueData | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"serve" | "line">("serve");

  useEffect(() => {
    async function init() {
      const [qRes, meRes] = await Promise.all([
        fetch("/api/tickets/queue", { cache: "no-store" }),
        fetch("/api/auth/me"),
      ]);
      const q = await qRes.json();
      setQueue(q);
      if (meRes.ok) {
        const me = await meRes.json();
        setUserId(me.user.id);
      }
    }
    init();
    const id = setInterval(init, 4000);
    return () => clearInterval(id);
  }, []);

  async function callNext() {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/tickets/next", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage(`Called ${data.ticket.displayCode}`);
      const qRes = await fetch("/api/tickets/queue", { cache: "no-store" });
      setQueue(await qRes.json());
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function updateTicket(id: string, status: "DONE" | "SKIPPED" | "CANCELLED") {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage(`${data.ticket.displayCode} marked ${status}`);
      const qRes = await fetch("/api/tickets/queue", { cache: "no-store" });
      setQueue(await qRes.json());
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  const myServing = (queue?.serving ?? []).filter((t) => t.servedBy?.id === userId);
  const current = myServing[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Serve queue</h1>
        <p className="mt-1 text-[var(--muted)]">
          Call the next waiting ticket, then mark it done to reveal the next one.
        </p>
      </div>

      <div className="flex gap-2 rounded-xl border border-[var(--line)] bg-white p-1 w-fit">
        <button
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === "serve" ? "bg-[var(--brand)] text-white" : "text-[var(--muted)]"
          }`}
          onClick={() => setTab("serve")}
        >
          My desk
        </button>
        <button
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === "line" ? "bg-[var(--brand)] text-white" : "text-[var(--muted)]"
          }`}
          onClick={() => setTab("line")}
        >
          All next tickets
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-teal-900">
          {message}
        </div>
      )}

      {tab === "serve" ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="surface p-6">
            <h2 className="text-lg font-bold">Current ticket</h2>
            {current ? (
              <div className="mt-6">
                <div
                  className="font-mono text-6xl font-bold"
                  style={{ color: current.category.color }}
                >
                  {current.displayCode}
                </div>
                <p className="mt-2 text-xl font-semibold">{current.category.name}</p>
                <p className="text-sm text-[var(--muted)]">Status: {current.status}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() => updateTicket(current.id, "DONE")}
                  >
                    Complete / Approve
                  </button>
                  <button
                    className="btn btn-warn"
                    disabled={busy}
                    onClick={() => updateTicket(current.id, "SKIPPED")}
                  >
                    Skip
                  </button>
                  <button
                    className="btn btn-danger"
                    disabled={busy}
                    onClick={() => updateTicket(current.id, "CANCELLED")}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <p className="text-[var(--muted)]">No ticket assigned to your desk.</p>
                <button
                  className="btn btn-primary mt-4"
                  disabled={busy || !queue?.next}
                  onClick={callNext}
                >
                  Call next ticket
                </button>
              </div>
            )}

            {current && current.status === "SERVING" && (
              <button
                className="btn btn-secondary mt-4"
                disabled={busy}
                onClick={callNext}
                title="Only if you have no serving ticket"
              >
                Call next (if free)
              </button>
            )}
          </section>

          <section className="surface p-6">
            <h2 className="text-lg font-bold">Up next</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {queue?.waitingCount ?? 0} waiting
            </p>
            <div className="mt-4 space-y-2 max-h-[420px] overflow-auto">
              {(queue?.waiting ?? []).slice(0, 12).map((t, i) => (
                <div
                  key={t.id}
                  className={`flex items-center justify-between rounded-xl border px-3 py-3 ${
                    i === 0
                      ? "border-orange-300 bg-orange-50"
                      : "border-[var(--line)]"
                  }`}
                >
                  <div>
                    <div className="font-mono text-lg font-bold">{t.displayCode}</div>
                    <div className="text-sm text-[var(--muted)]">{t.category.name}</div>
                  </div>
                  {i === 0 && (
                    <span className="badge bg-orange-200 text-orange-900">NEXT</span>
                  )}
                </div>
              ))}
            </div>
            {!current && (
              <button
                className="btn btn-primary mt-4 w-full"
                disabled={busy || !queue?.next}
                onClick={callNext}
              >
                Call next
              </button>
            )}
          </section>
        </div>
      ) : (
        <section className="surface p-6">
          <h2 className="text-lg font-bold">All users — next tickets tab</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Shared view of currently serving desks and the ordered waiting line.
          </p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="font-semibold">Serving</h3>
              <div className="mt-3 space-y-2">
                {(queue?.serving ?? []).length === 0 && (
                  <p className="text-sm text-[var(--muted)]">Nobody being served</p>
                )}
                {(queue?.serving ?? []).map((t) => (
                  <div
                    key={t.id}
                    className="flex justify-between rounded-xl border border-[var(--line)] px-3 py-3"
                  >
                    <div>
                      <div className="font-mono text-xl font-bold">{t.displayCode}</div>
                      <div className="text-sm text-[var(--muted)]">{t.category.name}</div>
                    </div>
                    <div className="text-sm text-[var(--muted)]">
                      {t.servedBy?.name ?? "Desk"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold">Waiting order</h3>
              <div className="mt-3 space-y-2 max-h-[480px] overflow-auto">
                {(queue?.waiting ?? []).map((t, i) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--line)] px-3 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[var(--muted)]">
                        #{i + 1}
                      </span>
                      <div>
                        <div className="font-mono text-lg font-bold">{t.displayCode}</div>
                        <div className="text-sm text-[var(--muted)]">{t.category.name}</div>
                      </div>
                    </div>
                    {i === 0 && (
                      <span className="badge bg-[var(--brand-soft)] text-[var(--brand-dark)]">
                        NEXT
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
