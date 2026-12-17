"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Github } from "lucide-react"
import { Logo } from "./logo"

const navLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/products", label: "Products" },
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
          <Logo />
        </Link>

        <ul className="flex items-center gap-0.5 sm:gap-1">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`relative rounded-full px-2 py-2 text-[13px] sm:px-4 sm:text-sm transition-colors duration-300 ${
                    active
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            )
          })}
          <li className="ml-1 hidden sm:block">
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
        </ul>
      </nav>
    </header>
  )
}
