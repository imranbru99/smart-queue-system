import { getDashboardStats } from "@/lib/stats";
import { getSession } from "@/lib/auth";

export default async function DashboardPage() {
  const [stats, user] = await Promise.all([getDashboardStats(), getSession()]);

  const cards = [
    { label: "Today", value: stats.today },
    { label: "Yesterday", value: stats.yesterday },
    { label: "Last week", value: stats.lastWeek },
    { label: "This month", value: stats.thisMonth },
    { label: "Last month", value: stats.lastMonth },
    { label: "All history", value: stats.all },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-[var(--muted)]">
          Welcome, {user?.name}. Ticket counts across periods.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="surface p-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
              {card.label}
            </p>
            <p className="mt-2 font-mono text-4xl font-bold text-[var(--brand-dark)]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="surface p-5">
          <p className="text-sm font-semibold text-[var(--muted)]">Waiting now</p>
          <p className="mt-2 font-mono text-3xl font-bold">{stats.waiting}</p>
        </div>
        <div className="surface p-5">
          <p className="text-sm font-semibold text-[var(--muted)]">Serving now</p>
          <p className="mt-2 font-mono text-3xl font-bold">{stats.serving}</p>
        </div>
        <div className="surface p-5">
          <p className="text-sm font-semibold text-[var(--muted)]">Done today</p>
          <p className="mt-2 font-mono text-3xl font-bold text-[var(--ok)]">
            {stats.doneToday}
          </p>
        </div>
      </div>

      <section className="surface p-6">
        <h2 className="text-lg font-bold">Today by category</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.todayByCategory.length === 0 && (
            <p className="text-sm text-[var(--muted)]">No tickets today yet</p>
          )}
          {stats.todayByCategory.map((row) => (
            <div
              key={row.categoryId}
              className="rounded-xl border border-[var(--line)] p-4"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: row.color }}
                />
                <span className="font-semibold">{row.name}</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold">{row.count}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
