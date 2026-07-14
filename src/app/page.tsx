"use client";

import Link from "next/link";
import { TicketGetPanel } from "@/components/TicketGetPanel";
import { SiteFooter } from "@/components/SiteFooter";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 12% 18%, #99f6e4 0%, transparent 42%), radial-gradient(circle at 88% 12%, #fed7aa 0%, transparent 36%), linear-gradient(160deg, #f8faf9 0%, #e7f3ef 55%, #f4f7f6 100%)",
        }}
      />
      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-8">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-2xl font-bold tracking-tight text-[var(--brand-dark)]">
            CareQueue
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/queue" className="btn btn-secondary py-2 text-sm">
              Live board
            </Link>
            <Link href="/login" className="btn btn-secondary py-2 text-sm">
              Staff login
            </Link>
          </div>
        </header>

        <TicketGetPanel mode="home" />
      </div>
      <div className="relative">
        <SiteFooter />
      </div>
    </main>
  );
}
