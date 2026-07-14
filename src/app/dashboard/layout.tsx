import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";
import { SiteFooter } from "@/components/SiteFooter";

const nav = [
  { href: "/dashboard", label: "Overview", roles: ["ADMIN", "MANAGER"] },
  { href: "/dashboard/serve", label: "Serve queue", roles: ["ADMIN", "MANAGER"] },
  { href: "/dashboard/history", label: "History", roles: ["ADMIN", "MANAGER"] },
  { href: "/dashboard/categories", label: "Categories", roles: ["ADMIN"] },
  { href: "/dashboard/managers", label: "Managers", roles: ["ADMIN"] },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) redirect("/login");

  const links = nav.filter((item) => item.roles.includes(user.role));

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-xl font-bold text-[var(--brand-dark)]">
              CareQueue
            </Link>
            <nav className="flex flex-wrap gap-1">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--muted)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-dark)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/queue" className="text-sm font-semibold text-[var(--brand)]">
              Live board
            </Link>
            <div className="text-sm text-[var(--muted)]">
              {user.name}{" "}
              <span className="badge bg-[var(--brand-soft)] text-[var(--brand-dark)]">
                {user.role}
              </span>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">{children}</main>
      <SiteFooter />
    </div>
  );
}
