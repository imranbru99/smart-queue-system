import { CONTACT_LINKS, DEVELOPER } from "@/lib/contacts";

type Props = {
  variant?: "light" | "dark";
};

export function SiteFooter({ variant = "light" }: Props) {
  const dark = variant === "dark";

  return (
    <footer
      className={`mt-auto border-t ${
        dark
          ? "border-white/15 bg-black/25 text-teal-50"
          : "border-[var(--line)] bg-white/80 text-[var(--ink)]"
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-lg font-bold tracking-tight">CareQueue / Smart Queue System</p>
            <p className={`mt-1 text-sm ${dark ? "text-teal-100/75" : "text-[var(--muted)]"}`}>
              Built by{" "}
              <a
                href={DEVELOPER.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-semibold underline-offset-2 hover:underline ${
                  dark ? "text-teal-100" : "text-[var(--brand-dark)]"
                }`}
              >
                {DEVELOPER.name}
              </a>
            </p>
            <p className={`mt-1 text-sm ${dark ? "text-teal-100/75" : "text-[var(--muted)]"}`}>
              <a href={DEVELOPER.emailHref} className="hover:underline">
                {DEVELOPER.email}
              </a>
              {" · "}
              <a
                href={DEVELOPER.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                WhatsApp {DEVELOPER.whatsappDisplay}
              </a>
            </p>
          </div>
          <a
            href={DEVELOPER.linktree}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-sm font-semibold underline-offset-2 hover:underline ${
              dark ? "text-orange-200" : "text-[var(--brand)]"
            }`}
          >
            All links → linktr.ee/ExpertImranDev
          </a>
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CONTACT_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded-lg px-2 py-1.5 text-sm transition ${
                dark
                  ? "hover:bg-white/10"
                  : "hover:bg-[var(--brand-soft)]"
              }`}
            >
              <span className={`font-semibold ${dark ? "text-teal-100" : "text-[var(--ink)]"}`}>
                {item.label}
              </span>
              <span className={`ml-2 ${dark ? "text-teal-100/70" : "text-[var(--muted)]"}`}>
                {item.display}
              </span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
