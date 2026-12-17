"use client"

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react"
import Link from "next/link"
import {
  ArrowDown,
  ArrowRight,
  Factory,
  HardDrive,
  Laptop,
  Package,
  Router,
  ServerOff,
  type LucideIcon,
} from "lucide-react"
import { PRODUCTS, type Product } from "@/lib/products"

/*
 * An organization as a map. Across: the places where an attacker can leave something.
 * Down: how deep somebody looks there. Each cell says who looks: the usual security stack,
 * a Nextron product, or nobody. It is a simplified picture, and the caption says so.
 */

type Mode = "stack" | "nextron"

const DEPTHS = [
  { name: "Known malware", short: "Malware", text: "Files that a signature recognizes" },
  { name: "Live activity", short: "Live", text: "Processes and logins, recorded as they happen" },
  { name: "Attacker tools", short: "Tools", text: "Renamed admin tools, obfuscated scripts, tool output" },
  { name: "Persistence", short: "Persist.", text: "Web shells, config backdoors, autostarts: the ways back in" },
  { name: "Old traces", short: "Traces", text: "Caches and logs from activity that nobody recorded" },
]

interface Cell {
  /** What a usual security stack sees here. A note marks partial coverage. */
  stack?: { tool: "Antivirus" | "EDR" | "SIEM"; note?: string }
  /** The Nextron products that look here, and the name shown in the cell. */
  nextron?: { products: string[]; label: string }
  /** Why this depth does not exist for this asset. */
  na?: string
}

interface Asset {
  id: string
  name: string
  examples: string
  icon: LucideIcon
  /** Why the usual stack leaves this place open. */
  gap: string
  /** One cell per entry in DEPTHS. */
  cells: Cell[]
  products: { id: string; how: string }[]
}

const ENDPOINT_SCAN = { products: ["thor", "thor-cloud", "management-center"], label: "THOR" }
const AGENTLESS_SCAN = { products: ["thor", "management-center", "thor-thunderstorm"], label: "THOR, Thunderstorm" }
const THUNDERSTORM = { products: ["thor-thunderstorm"], label: "Thunderstorm" }
const FORENSIC_LAB = { products: ["thor-forensic-lab"], label: "Forensic Lab" }
const LOGS_ONLY: Cell = { stack: { tool: "SIEM", note: "logs only" } }

const ASSETS: Asset[] = [
  {
    id: "endpoints",
    name: "Workstations and servers",
    examples: "Windows, Linux, macOS",
    icon: Laptop,
    gap: "Your antivirus and EDR work here. They stop known malware and record activity from the day the agent is installed. A web shell, a changed config or a scheduled task from before that day stays where it is.",
    cells: [
      { stack: { tool: "Antivirus" }, nextron: ENDPOINT_SCAN },
      { stack: { tool: "EDR" }, nextron: { products: ["aurora"], label: "Aurora" } },
      { nextron: ENDPOINT_SCAN },
      { nextron: ENDPOINT_SCAN },
      { nextron: ENDPOINT_SCAN },
    ],
    products: [
      { id: "thor", how: "One host. Copy it over and run it. Nothing gets installed." },
      { id: "thor-cloud", how: "Many hosts, managed from a web console." },
      { id: "management-center", how: "Many hosts, with scans, response and all data on your own servers." },
      { id: "aurora", how: "Sigma rules on the live event stream of a Windows host." },
    ],
  },
  {
    id: "agentless",
    name: "Systems without an agent",
    examples: "Old Windows, AIX, Solaris, isolated networks",
    icon: ServerOff,
    gap: "The EDR doesn't support the operating system, or the network is isolated and a cloud agent can't report home. What happens on these systems is rarely checked.",
    cells: [
      { stack: { tool: "Antivirus", note: "partly" }, nextron: AGENTLESS_SCAN },
      LOGS_ONLY,
      { nextron: AGENTLESS_SCAN },
      { nextron: AGENTLESS_SCAN },
      { nextron: AGENTLESS_SCAN },
    ],
    products: [
      { id: "thor", how: "Runs without installation and without a network connection." },
      { id: "management-center", how: "Has agents for AIX, and works without internet access." },
      { id: "thor-thunderstorm", how: "Collectors for AIX, Solaris and old Windows send files to your scan server." },
    ],
  },
  {
    id: "network",
    name: "Network and edge devices",
    examples: "Firewalls, VPN gateways, load balancers, hypervisors",
    icon: Router,
    gap: "These devices face the internet and accept no security agent, which makes them a good place for an attacker to stay. Their logs may reach your SIEM. Nobody checks the files on them.",
    cells: [{ nextron: THUNDERSTORM }, LOGS_ONLY, { nextron: THUNDERSTORM }, { nextron: THUNDERSTORM }, { nextron: THUNDERSTORM }],
    products: [{ id: "thor-thunderstorm", how: "A small collector on the device sends files to THOR on your own server." }],
  },
  {
    id: "industrial",
    name: "Industrial systems",
    examples: "PLCs, HMIs, control systems",
    icon: Factory,
    gap: "Often nothing may be installed on a control system, and it has no connection to the outside. So no security product runs there.",
    cells: [{ nextron: THUNDERSTORM }, LOGS_ONLY, { nextron: THUNDERSTORM }, { nextron: THUNDERSTORM }, { nextron: THUNDERSTORM }],
    products: [
      { id: "thor-thunderstorm", how: "Export the files and submit them. The scanner and your files stay in your own network." },
    ],
  },
  {
    id: "evidence",
    name: "Images and backups",
    examples: "Disk images, backups, memory dumps",
    icon: HardDrive,
    gap: "An EDR watches running systems, so the backup you are about to restore never passes through it. An antivirus scan finds the malware in it, but not the web shell or the changed config that lets an attacker back in.",
    cells: [
      { stack: { tool: "Antivirus", note: "if you scan it" }, nextron: FORENSIC_LAB },
      { na: "Nothing runs in an image" },
      { nextron: FORENSIC_LAB },
      { nextron: FORENSIC_LAB },
      { nextron: FORENSIC_LAB },
    ],
    products: [
      { id: "thor-forensic-lab", how: "Scans mounted images, backups and memory dumps on your workstation, several at a time." },
    ],
  },
  {
    id: "pipeline",
    name: "Build pipelines",
    examples: "Packages, dependencies, build artifacts",
    icon: Package,
    gap: "Most dependency scanners look for known vulnerabilities. A new package with a backdoor doesn't have one.",
    cells: [
      { nextron: THUNDERSTORM },
      { na: "A package does nothing until somebody installs it" },
      { nextron: THUNDERSTORM },
      { nextron: THUNDERSTORM },
      { na: "A new package has no past to examine" },
    ],
    products: [
      { id: "thor-thunderstorm", how: "A build step submits packages and artifacts over HTTP before they ship." },
    ],
  },
]

/** Cells that nothing in the usual stack looks at. */
const BLIND_SPOTS = ASSETS.flatMap((asset) => asset.cells).filter((cell) => !cell.na && !cell.stack).length

const HATCH = "repeating-linear-gradient(135deg, var(--color-border-strong) 0 1px, transparent 1px 7px)"

function getProduct(id: string): Product {
  const product = PRODUCTS.find((entry) => entry.id === id)
  if (!product) throw new Error(`components/products/coverage-map.tsx: unknown product "${id}"`)
  return product
}

/** Valhalla is a rule feed for the tools a customer already runs, so it lights up the stack's cells. */
function isCoveredBy(cell: Cell, productId: string) {
  if (productId === "valhalla") return Boolean(cell.stack)
  return Boolean(cell.nextron?.products.includes(productId))
}

function stackText(cell: Cell) {
  if (!cell.stack) return "Blind spot"
  return cell.stack.note ? `${cell.stack.tool}, ${cell.stack.note}` : cell.stack.tool
}

interface CellProps {
  cell: Cell
  /** The Nextron product in this cell is shown. */
  lit: boolean
  /** Another product is highlighted, so this cell steps back. */
  dim: boolean
  /** The highlighted product works through the stack tool in this cell. */
  ring: boolean
  delay: number
  style?: CSSProperties
  onEnter?: () => void
}

function cellTone({ cell, lit, ring }: Pick<CellProps, "cell" | "lit" | "ring">) {
  if (cell.stack) {
    const border = lit || ring ? "border-[var(--color-accent)]/45" : "border-[var(--color-border)]"
    return `${border} bg-[var(--color-text-muted)]/15`
  }
  return lit
    ? "border-[var(--color-accent)]/45 bg-[var(--color-accent)]/10 shadow-[0_0_24px_-8px_var(--color-accent-glow)]"
    : "border-dashed border-[var(--color-border-strong)]"
}

const CELL_MOTION = "transition-[background-color,border-color,box-shadow,opacity] duration-500"

/** Diagonal lines over a cell that nobody looks at. Fades out when a product takes the cell. */
function Hatch({ show, delay }: { show: boolean; delay: number }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500 ${show ? "opacity-100" : "opacity-0"}`}
      style={{ backgroundImage: HATCH, transitionDelay: `${delay}ms` }}
    />
  )
}

/** A cell of the desktop grid, with the names written out. */
function GridCell({ cell, lit, dim, ring, delay, style, onEnter }: CellProps) {
  if (cell.na) {
    return (
      <div className="relative flex min-h-16 items-center justify-center" style={style} title={cell.na} onMouseEnter={onEnter}>
        <span aria-hidden className="h-px w-5 bg-[var(--color-border-strong)]" />
        <span className="sr-only">Does not apply: {cell.na}</span>
      </div>
    )
  }
  const fade = { transitionDelay: `${delay}ms` }
  const label = "transition-opacity duration-500"
  return (
    <div
      className={`relative flex min-h-16 flex-col justify-center gap-0.5 rounded-xl border px-3 py-2 text-[13px] leading-tight ${CELL_MOTION} ${cellTone({ cell, lit, ring })} ${dim ? "opacity-30" : ""}`}
      style={{ ...style, ...fade }}
      onMouseEnter={onEnter}
    >
      {!cell.stack && <Hatch show={!lit} delay={delay} />}
      {cell.stack ? (
        <>
          <span className="relative text-[var(--color-text-secondary)]">
            {cell.stack.tool}
            {cell.stack.note && <span className="text-[var(--color-text-muted)]">, {cell.stack.note}</span>}
          </span>
          {cell.nextron && (
            <span className={`relative text-[var(--color-accent)] ${label} ${lit ? "opacity-100" : "opacity-0"}`} style={fade}>
              + {cell.nextron.label}
            </span>
          )}
        </>
      ) : (
        <span className="relative grid">
          <span
            className={`col-start-1 row-start-1 text-[var(--color-text-muted)] ${label} ${lit ? "opacity-0" : "opacity-100"}`}
            style={fade}
            aria-hidden={lit}
          >
            Blind spot
          </span>
          <span
            className={`col-start-1 row-start-1 font-medium text-[var(--color-accent)] ${label} ${lit ? "opacity-100" : "opacity-0"}`}
            style={fade}
            aria-hidden={!lit}
          >
            {cell.nextron?.label}
          </span>
        </span>
      )}
    </div>
  )
}

/** A cell of the phone layout: the depth as its label, the coverage as its color. */
function MiniCell({ cell, lit, dim, ring, delay, depth }: CellProps & { depth: (typeof DEPTHS)[number] }) {
  if (cell.na) {
    return (
      <span className="flex h-9 items-center justify-center">
        <span aria-hidden className="h-px w-4 bg-[var(--color-border-strong)]" />
        <span className="sr-only">
          {depth.name}: does not apply. {cell.na}
        </span>
      </span>
    )
  }
  const text = !cell.stack && lit ? "text-[var(--color-accent)]" : cell.stack ? "text-[var(--color-text-secondary)]" : "text-[var(--color-text-muted)]"
  return (
    <span
      className={`relative flex h-9 items-center justify-center rounded-lg border text-[11px] ${CELL_MOTION} ${cellTone({ cell, lit, ring })} ${text} ${dim ? "opacity-30" : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {!cell.stack && <Hatch show={!lit} delay={delay} />}
      <span className="relative">{depth.short}</span>
      <span className="sr-only">
        : {stackText(cell)}
        {lit && cell.nextron ? `, ${cell.nextron.label}` : ""}
      </span>
    </span>
  )
}

function ProductLinks({ asset }: { asset: Asset }) {
  return (
    <ul className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)] lg:grid lg:grid-cols-2 lg:gap-3 lg:divide-y-0 lg:border-y-0">
      {asset.products.map(({ id, how }) => (
        <li key={id}>
          <Link
            href={`/products#${id}`}
            className="group flex h-full items-center gap-4 py-3.5 lg:rounded-2xl lg:border lg:border-[var(--color-border)] lg:bg-[var(--color-background-deep)]/60 lg:px-5 lg:py-3.5 lg:transition-colors lg:duration-300 lg:hover:border-[var(--color-highlight)]/50"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-2xl leading-tight text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-highlight)] lg:text-[1.375rem]">
                {getProduct(id).name}
              </span>
              <span className="mt-1 block text-[15px] leading-snug text-[var(--color-text-secondary)] lg:text-sm">{how}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--color-highlight)]" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Who looks at each depth of one asset, in words. Shown on phones, where the cells have no room for names. */
function DepthList({ asset }: { asset: Asset }) {
  return (
    <dl className="text-sm">
      {DEPTHS.map((depth, row) => {
        const cell = asset.cells[row]
        return (
          <div key={depth.name} className="flex items-baseline justify-between gap-4 border-t border-[var(--color-border)] py-2">
            <dt className="text-[var(--color-text-secondary)]">{depth.name}</dt>
            <dd className="text-right text-[var(--color-text-muted)]">
              {cell.na ? (
                "Does not apply"
              ) : (
                <>
                  {stackText(cell)}
                  {cell.nextron && (
                    <span className="text-[var(--color-accent)]">
                      {cell.stack ? " + " : " → "}
                      {cell.nextron.label}
                    </span>
                  )}
                </>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

function LegendItem({ label, className, hatch = false }: { label: string; className: string; hatch?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className={`h-3.5 w-3.5 rounded border ${className}`} style={hatch ? { backgroundImage: HATCH } : undefined} />
      {label}
    </span>
  )
}

function Legend({ className }: { className: string }) {
  return (
    <p className={`flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[var(--color-text-muted)] ${className}`}>
      <LegendItem label="Your stack" className="border-[var(--color-border)] bg-[var(--color-text-muted)]/25" />
      <LegendItem label="Blind spot" className="border-dashed border-[var(--color-border-strong)]" hatch />
      <LegendItem label="Nextron" className="border-[var(--color-accent)]/60 bg-[var(--color-accent)]/20" />
    </p>
  )
}

export function CoverageMap() {
  const [mode, setMode] = useState<Mode>("stack")
  const [selected, setSelected] = useState(ASSETS[0].id)
  // On phones the assets are an accordion, and all of them start closed so the whole map fits on one screen.
  const [open, setOpen] = useState<string | null>(null)
  const [hot, setHot] = useState<string | null>(null)
  const [count, setCount] = useState(BLIND_SPOTS)
  const rootRef = useRef<HTMLDivElement>(null)
  const touched = useRef(false)

  // Show the stack on its own first, then let the products fill the gaps.
  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800
    let timer: number | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        timer = window.setTimeout(() => {
          if (!touched.current) setMode("nextron")
        }, wait)
      },
      { threshold: 0.25 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [])

  // Count the blind spots up or down together with the cells.
  const target = mode === "stack" ? BLIND_SPOTS : 0
  useEffect(() => {
    if (count === target) return
    const timer = window.setTimeout(() => setCount((value) => value + Math.sign(target - value)), 45)
    return () => window.clearTimeout(timer)
  }, [count, target])

  const choose = (next: Mode) => {
    touched.current = true
    setMode(next)
  }

  const cellProps = (cell: Cell, column: number, row: number) => ({
    cell,
    lit: Boolean(cell.nextron) && (mode === "nextron" || (hot !== null && isCoveredBy(cell, hot))),
    dim: hot !== null && !isCoveredBy(cell, hot),
    ring: hot === "valhalla" && Boolean(cell.stack),
    delay: column * 70 + row * 45,
  })

  return (
    <div
      ref={rootRef}
      className="rounded-3xl border border-[var(--color-border-strong)] bg-[var(--color-background-deep)]/80 p-4 sm:p-7 lg:p-8"
    >
      {/* ── Title, counter and switch ── */}
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h2 className="text-lg text-[var(--color-text-primary)]">Where do you need to look?</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            <span className="hidden lg:inline">Move over an asset to see what covers it.</span>
            <span className="lg:hidden">Tap an asset to see what covers it.</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="flex items-baseline gap-2.5" aria-live="polite">
            <span
              className={`font-serif text-5xl leading-none tabular-nums transition-colors duration-500 ${count === 0 ? "text-[var(--color-accent)]" : "text-[var(--color-text-primary)]"}`}
            >
              {count}
            </span>
            <span className="text-[15px] text-[var(--color-text-secondary)]">{count === 1 ? "blind spot" : "blind spots"}</span>
          </p>
          <div role="group" aria-label="What the map shows" className="inline-flex rounded-full border border-[var(--color-border-strong)] p-1">
            {(["stack", "nextron"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={mode === option}
                onClick={() => choose(option)}
                className={`rounded-full px-4 py-2 text-sm transition-colors duration-300 ${
                  mode === option
                    ? "bg-[var(--color-highlight)]/15 text-[var(--color-highlight)]"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {option === "stack" ? "Your stack" : "With Nextron"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Legend className="mt-5 lg:hidden" />

      {/* ── Desktop: assets across, depth down ── */}
      <div className="mt-6 hidden grid-cols-[11rem_repeat(6,minmax(0,1fr))] gap-2 lg:grid">
        <div className="flex flex-col justify-between pb-3 pr-3 text-xs text-[var(--color-text-muted)]" style={{ gridColumn: 1, gridRow: 1 }}>
          <span className="flex items-center gap-1.5 self-end">
            Where you look <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="flex items-center gap-1.5">
            How deep <ArrowDown className="h-3.5 w-3.5" />
          </span>
        </div>
        {DEPTHS.map((depth, row) => (
          <div key={depth.name} className="flex flex-col justify-center pr-4" style={{ gridColumn: 1, gridRow: row + 2 }}>
            <p className="text-[15px] font-medium text-[var(--color-text-primary)]">{depth.name}</p>
            <p className="mt-0.5 text-xs leading-snug text-[var(--color-text-muted)]">{depth.text}</p>
          </div>
        ))}
        {ASSETS.map((asset, column) => {
          const active = asset.id === selected
          const select = () => setSelected(asset.id)
          return (
            <Fragment key={asset.id}>
              <div
                aria-hidden
                className={`-m-1 rounded-2xl border transition-colors duration-300 ${active ? "border-[var(--color-border-strong)] bg-[var(--color-panel-raised)]/70" : "border-transparent"}`}
                style={{ gridColumn: column + 2, gridRow: "1 / span 6" }}
                onMouseEnter={select}
              />
              <button
                type="button"
                aria-pressed={active}
                onMouseEnter={select}
                onFocus={select}
                onClick={select}
                className="relative flex flex-col items-start justify-end rounded-xl px-3 pb-3 pt-3 text-left" title={asset.examples}
                style={{ gridColumn: column + 2, gridRow: 1 }}
              >
                <asset.icon
                  className={`mb-1.5 h-7 w-7 transition-colors duration-300 ${active ? "text-[var(--color-accent)]" : "text-[var(--color-text-secondary)]"}`}
                  strokeWidth={1.25}
                />
                <span className="text-[15px] font-medium leading-tight text-[var(--color-text-primary)]">{asset.name}</span>
              </button>
              {asset.cells.map((cell, row) => (
                <GridCell
                  key={DEPTHS[row].name}
                  {...cellProps(cell, column, row)}
                  style={{ gridColumn: column + 2, gridRow: row + 2 }}
                  onEnter={select}
                />
              ))}
            </Fragment>
          )
        })}
      </div>

      {/* ── Phone and tablet: one asset per row, its depths as a strip ── */}
      <ul className="mt-5 space-y-2 lg:hidden">
        {ASSETS.map((asset, column) => {
          const active = asset.id === open
          return (
            <li
              key={asset.id}
              className={`rounded-2xl border transition-colors duration-300 ${active ? "border-[var(--color-border-strong)] bg-[var(--color-panel-raised)]/70" : "border-[var(--color-border)]"}`}
            >
              <button
                type="button"
                aria-expanded={active}
                onClick={() => setOpen(active ? null : asset.id)}
                className="block w-full p-3 text-left"
              >
                <span className="flex items-start gap-3">
                  <asset.icon
                    className={`mt-0.5 h-5 w-5 shrink-0 ${active ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]"}`}
                    strokeWidth={1.5}
                  />
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium leading-tight text-[var(--color-text-primary)]">{asset.name}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-[var(--color-text-muted)]">{asset.examples}</span>
                  </span>
                </span>
                <span className="mt-3 grid grid-cols-5 gap-1">
                  {asset.cells.map((cell, row) => (
                    <MiniCell key={DEPTHS[row].name} {...cellProps(cell, column, row)} depth={DEPTHS[row]} />
                  ))}
                </span>
              </button>
              {active && (
                <div className="px-3 pb-4">
                  <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{asset.gap}</p>
                  <div className="mt-4">
                    <DepthList asset={asset} />
                  </div>
                  <ProductLinks asset={asset} />
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {/* ── Products: highlight what each one covers, or jump to it ── */}
      <ul className="mt-5 flex flex-wrap items-center gap-2 lg:mt-4">
        <li className="mr-1.5 w-full text-sm text-[var(--color-text-muted)] sm:w-auto">By product</li>
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            <Link
              href={`/products#${product.id}`}
              title={product.essence}
              onMouseEnter={() => setHot(product.id)}
              onMouseLeave={() => setHot(null)}
              onFocus={() => setHot(product.id)}
              onBlur={() => setHot(null)}
              className="inline-flex rounded-full border border-[var(--color-border-strong)] px-3.5 py-1.5 text-sm text-[var(--color-text-secondary)] transition-colors duration-300 hover:border-[var(--color-accent)]/50 hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)]"
            >
              {product.name}
            </Link>
          </li>
        ))}
      </ul>

      {/* ── Desktop: the selected asset. All panels share one grid cell, so the height never jumps. ── */}
      <div className="mt-4 hidden lg:grid">
        {ASSETS.map((asset) => {
          const active = asset.id === selected
          return (
            <div
              key={asset.id}
              aria-hidden={!active}
              className={`col-start-1 row-start-1 grid grid-cols-[1fr_1.55fr] items-start gap-x-12 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 px-7 py-6 transition-opacity duration-300 ${active ? "opacity-100" : "invisible opacity-0"}`}
            >
              <div>
                <p className="text-sm text-[var(--color-accent)]">{asset.examples}</p>
                <h3 className="mt-2 font-serif text-3xl leading-[1.05] text-[var(--color-text-primary)]">{asset.name}</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{asset.gap}</p>
              </div>
              <div>
                <p className="mb-3 text-sm text-[var(--color-text-muted)]">What looks here</p>
                <ProductLinks asset={asset} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
        <Legend className="hidden lg:flex" />
        <p className="max-w-xl text-[13px] leading-relaxed text-[var(--color-text-muted)]">
          A simplified picture. Real products overlap, and what your own stack covers depends on how it is set up. The
          map shows where nobody looks at all.
        </p>
      </div>
    </div>
  )
}
