import Link from "next/link";
import { Wordmark } from "@/components/ui/logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Analyze a workload", href: "/analyze" },
      { label: "How it works", href: "/#how-it-works" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Why costs drift", href: "/#problem" },
      { label: "Features", href: "/#features" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-rule bg-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-xs">
          <Wordmark />
          <p className="mt-4 text-sm text-ink-3">
            See what your LLM workload costs, and what it could cost, in about a minute.
          </p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-ink-3">{c.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-ink-3 sm:flex-row sm:justify-between sm:px-8">
          <span>© 2026 TokenTrim. Estimates use published list prices and are not billing advice.</span>
        </div>
      </div>
    </footer>
  );
}
