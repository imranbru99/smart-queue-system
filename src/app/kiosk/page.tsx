"use client";

import { TicketGetPanel } from "@/components/TicketGetPanel";
import { SiteFooter } from "@/components/SiteFooter";

/** Dedicated kiosk tab URL — same get-ticket + auto PDF print flow as home. */
export default function KioskPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[linear-gradient(160deg,#ecfdf5,#f8fafc_45%,#fff7ed)]">
      <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <div className="mb-2 text-center text-xl font-bold text-[var(--brand-dark)]">
          CareQueue Kiosk
        </div>
        <TicketGetPanel mode="kiosk" />
      </div>
      <SiteFooter />
    </main>
  );
}
