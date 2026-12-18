import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Logo } from "./logo"
import { COMPANY_URL, GITHUB_ORGS } from "@/lib/site"

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/projects", label: "Projects" },
      { href: "/blog", label: "Blog" },
      { href: "/products", label: "Products" },
      { href: "/agentic-ir", label: "Agentic IR" },
    ],
  },
  {
    title: "GitHub",
    links: GITHUB_ORGS.map((org) => ({ href: org.href, label: org.name, external: true })),
  },
  {
    title: "Company",
    links: [
      { href: COMPANY_URL, label: "Nextron Systems", external: true },
      { href: "/imprint", label: "Imprint" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-[var(--color-border)] bg-[var(--color-background-deep)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--color-accent)]/40 to-transparent" />
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-[var(--color-text-muted)]">
            The workspace of the Nextron Research team. Tools, scripts and experiments, shared early.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
              {column.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  {"external" in link && link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-highlight)]"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-highlight)]"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--color-border)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-[var(--color-text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Nextron Systems GmbH · Nextron Labs</p>
          <p className="font-mono">Built by Nextron Research</p>
        </div>
      </div>
    </footer>
  )
}
