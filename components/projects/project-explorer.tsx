"use client"

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Search, X } from "lucide-react"
import type { ProjectSummary } from "@/lib/projects"
import { SectionHeading } from "@/components/section-heading"
import { ProjectCard } from "./project-card"

type SortKey = "featured" | "stars" | "recent" | "name"

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Curated" },
  { key: "stars", label: "Stars" },
  { key: "recent", label: "Recent" },
  { key: "name", label: "A–Z" },
]

interface ProjectExplorerProps {
  projects: ProjectSummary[]
  categories: { name: string; count: number }[]
}

export function ProjectExplorer({ projects, categories }: ProjectExplorerProps) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>("featured")
  const inputRef = useRef<HTMLInputElement>(null)

  // Restore state from the URL (?category=…&q=…)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const initialCategory = params.get("category")
    if (initialCategory && categories.some((c) => c.name === initialCategory)) setCategory(initialCategory)
    const q = params.get("q")
    if (q) setQuery(q)
  }, [categories])

  // Keep the URL shareable
  useEffect(() => {
    const params = new URLSearchParams()
    if (category) params.set("category", category)
    if (query) params.set("q", query)
    const search = params.toString()
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname)
  }, [category, query])

  // "/" focuses search
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(target.tagName)) {
        event.preventDefault()
        inputRef.current?.focus()
      }
      if (event.key === "Escape" && document.activeElement === inputRef.current) {
        setQuery("")
        inputRef.current?.blur()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = projects.filter((p) => {
      if (category && p.category !== category) return false
      if (!q) return true
      return [p.name, p.description, p.language ?? "", p.category, ...p.tags].some((v) => v.toLowerCase().includes(q))
    })
    const sorted = [...list]
    if (sort === "stars") sorted.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
    if (sort === "recent") sorted.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }))
    return sorted
  }, [projects, category, query, sort])

  const showcase = !query && !category && sort === "featured"
  const featured = showcase ? filtered.filter((p) => p.featured) : []
  // The first card takes four cells of the three-column grid. Whatever is missing for a full last row
  // is filled by making the last card, and if needed the fourth one, two columns wide.
  const gap = (3 - ((featured.length + 3) % 3)) % 3
  const wideFeatured = new Set(featured.length > 5 ? [featured.length - 1, 3].slice(0, gap) : [])
  const rest = showcase ? filtered.filter((p) => !p.featured) : filtered
  const gridKey = `${category ?? "all"}|${query}|${sort}`

  return (
    <div>
      {/* Toolbar */}
      <div className="sticky top-24 z-30 -mx-2 mb-12 rounded-2xl border border-line bg-[#0b0e0e]/75 p-2 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <label className="relative lg:w-60 lg:flex-none">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects…"
              className="h-10 w-full rounded-xl border border-transparent bg-white/[0.03] pl-10 pr-10 text-sm text-fg placeholder:text-fg-muted transition-colors focus:border-accent/40 focus:bg-white/[0.05] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line-strong px-1.5 font-mono text-micro text-fg-muted sm:block">
                /
              </kbd>
            )}
          </label>

          <div className="-mx-1 flex min-w-0 gap-0.5 overflow-x-auto px-1 [mask-image:linear-gradient(to_right,black_92%,transparent)] [scrollbar-width:none] lg:flex-1 [&::-webkit-scrollbar]:hidden">
            <Chip active={category === null} onClick={() => setCategory(null)} label="All" count={projects.length} />
            {categories.map((c) => (
              <Chip
                key={c.name}
                active={category === c.name}
                onClick={() => setCategory(category === c.name ? null : c.name)}
                label={c.name}
                count={c.count}
              />
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-xl bg-white/[0.03] p-1">
            {SORTS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSort(s.key)}
                className={`rounded-lg px-2 py-1.5 text-xs transition-colors ${
                  sort === s.key
                    ? "selected"
                    : "text-fg-muted hover:text-fg"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured bento */}
      {featured.length > 0 && (
        <section className="mb-20" aria-labelledby="featured-heading">
          <SectionHeading size="group" id="featured-heading" eyebrow="Spotlight" title="Featured projects" />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[auto_auto]">
            {featured.map((project, index) => (
              <div
                key={project.id}
                className={`card-enter ${
                  index === 0 ? "md:col-span-2 lg:row-span-2" : wideFeatured.has(index) ? "lg:col-span-2" : ""
                }`}
                style={{ "--delay": `${index * 70}ms` } as CSSProperties}
              >
                <ProjectCard project={project} variant={index === 0 ? "hero" : wideFeatured.has(index) ? "wide" : "default"} priority={index < 3} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All projects */}
      <section aria-labelledby="all-heading">
        <SectionHeading
          size="group"
          id="all-heading"
          eyebrow={showcase ? "Archive" : "Results"}
          title={showcase ? "Everything else from the lab" : category ?? "Search results"}
          aside={
            <p className="meta text-fg-muted">
              {rest.length} {rest.length === 1 ? "project" : "projects"}
            </p>
          }
        />
        {rest.length > 0 ? (
          <div key={gridKey} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((project, index) => (
              <div key={project.id} className="card-enter" style={{ "--delay": `${Math.min(index, 12) * 45}ms` } as CSSProperties}>
                <ProjectCard project={project} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line-strong px-6 py-20 text-center">
            <p className="heading-3">Nothing found.</p>
            <p className="mt-2 text-sm text-fg-muted">Try a different search term or category.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setCategory(null)
              }}
              className="mt-6 btn btn-ghost btn-sm"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function Chip({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm transition-all duration-300 ${
        active
          ? "selected"
          : "text-fg-soft hover:bg-white/[0.04] hover:text-fg"
      }`}
    >
      {label}
      <span className={`font-mono text-micro ${active ? "text-highlight" : "text-fg-muted"}`}>{count}</span>
    </button>
  )
}
