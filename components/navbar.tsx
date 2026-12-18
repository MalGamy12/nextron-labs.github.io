"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowUpRight, Github } from "lucide-react"
import { COMPANY_URL } from "@/lib/site"
import { Logo } from "./logo"

// `short` replaces the label below 768px, where the bar has no room for four full labels.
const navLinks: { href: string; label: string; short?: string }[] = [
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/products", label: "Products" },
  { href: "/agentic-ir", label: "Agentic IR", short: "IR" },
]

export function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-4 sm:px-4">
      <nav
        className={`pointer-events-auto flex w-full max-w-5xl items-center justify-between rounded-full border py-2 pl-4 pr-2 transition-all sm:pr-3 duration-500 ${
          scrolled
            ? "border-[var(--color-border-strong)] bg-[#0a0d0d]/70 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <Link href="/" className="group rounded-full" aria-label="Nextron Labs home">
          <Logo compactOnPhone />
        </Link>

        <ul className="flex items-center gap-0.5 sm:gap-1">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-label={link.short ? link.label : undefined}
                  className={`relative whitespace-nowrap rounded-full px-1.5 py-2 text-[13px] max-[349px]:px-[3px] max-[349px]:text-[12px] sm:px-3 md:px-4 sm:text-sm transition-colors duration-300 ${
                    active
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {link.short ? (
                    <>
                      <span className="md:hidden">{link.short}</span>
                      <span className="max-md:hidden">{link.label}</span>
                    </>
                  ) : (
                    link.label
                  )}
                </Link>
              </li>
            )
          })}
          <li className="ml-1 hidden md:block">
            <a
              href="https://github.com/Nextron-Labs"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nextron Labs on GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-all duration-300 hover:border-[var(--color-highlight)]/50 hover:text-[var(--color-highlight)] hover:shadow-[0_0_20px_var(--color-highlight-glow)]"
            >
              <Github className="h-4 w-4" />
            </a>
          </li>
          {/* The way to the company website: the only solid element in the bar, on every screen size. */}
          <li className="ml-1 sm:ml-2">
            <a
              href={COMPANY_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nextron Systems, our company website (opens in a new tab)"
              className="group/site flex h-9 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--color-highlight)] pl-3 pr-2.5 text-[13px] font-medium max-[349px]:px-2.5 text-[var(--color-highlight-ink)] transition-all duration-300 hover:bg-[var(--color-highlight-light)] hover:shadow-[0_0_24px_var(--color-highlight-glow)] sm:gap-1.5 sm:pl-4 sm:pr-3 sm:text-sm"
            >
              <span>
                Nextron<span className="hidden sm:inline"> Systems</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/site:-translate-y-0.5 group-hover/site:translate-x-0.5 max-[349px]:hidden sm:h-4 sm:w-4" />
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
