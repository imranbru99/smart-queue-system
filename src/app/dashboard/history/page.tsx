"use client";

import { useEffect, useState } from "react";

type Ticket = {
  id: string;
  displayCode: string;
  status: string;
  createdAt: string;
  completedAt: string | null;
  category: { name: string; code: string; color: string };
  servedBy: { name: string } | null;
};

const RANGES = [
  { key: "", label: "All" },
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "lastWeek", label: "Last week" },
  { key: "thisMonth", label: "This month" },
  { key: "lastMonth", label: "Last month" },
];

const STATUSES = ["", "WAITING", "SERVING", "DONE", "SKIPPED", "CANCELLED"];

export default function HistoryPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [range, setRange] = useState("today");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (range) params.set("range", range);
    if (status) params.set("status", status);
    params.set("take", "100");
    fetch(`/api/tickets?${params}`)
      .then((r) => r.json())
      .then((data) => setTickets(data.tickets ?? []))
      .finally(() => setLoading(false));
  }, [range, status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">History</h1>
        <p className="mt-1 text-[var(--muted)]">
          Filter tickets by period and status.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          className="field max-w-xs"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          {RANGES.map((r) => (
            <option key={r.key || "all"} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
        <select
          className="field max-w-xs"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s || "all-status"} value={s}>
              {s || "All statuses"}
            </option>
          ))}
        </select>
      </div>

      <div className="surface overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-slate-50 text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-semibold">Ticket</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Created</th>
              <th className="px-4 py-3 font-semibold">Served by</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-[var(--muted)]">
                  Loading…
                </td>
              </tr>
            )}
            {!loading && tickets.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-[var(--muted)]">
                  No tickets found
                </td>
              </tr>
            )}
            {tickets.map((t) => (
              <tr key={t.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-mono font-bold">{t.displayCode}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: t.category.color }}
                    />
                    {t.category.name}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="badge bg-slate-100 text-slate-700">{t.status}</span>
                </td>
                <td className="px-4 py-3 text-[var(--muted)]">
                  {new Date(t.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">{t.servedBy?.name ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
