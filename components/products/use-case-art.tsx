import type { ReactNode } from "react"
import { FileText, Laptop, Link2, type LucideIcon } from "lucide-react"

/*
 * One illustration per use case, in the style of the product diagrams: plain HTML, mint for the Nextron parts,
 * yellow for the one thing a reader should look at first. All of them are schematic, and their titles say so.
 */

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="flex min-h-[14.5rem] flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/70 p-4 sm:p-5">
      <figcaption className="mb-4 text-[13px] text-[var(--color-text-muted)]">{title}</figcaption>
      <div className="my-auto">{children}</div>
    </figure>
  )
}

/** A horizontal connector with an arrow head. */
function Connector({ label, back = false }: { label?: string; back?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-1 text-center text-xs leading-tight text-[var(--color-text-secondary)]">
      {label}
      <svg viewBox="0 0 52 12" className={`h-3 w-9 text-[var(--color-accent)] sm:w-[52px] ${back ? "rotate-180" : ""}`} aria-hidden>
        <path d="M0 6h49M44.5 1.5 50 6l-5.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </span>
  )
}

/* ── Disk images: the pile after the scan ── */
const SERIOUS = new Set([4, 13, 19])

function ImagesArt() {
  return (
    <Frame title="Two dozen images after the scan (schematic)">
      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12" aria-hidden>
        {Array.from({ length: 24 }, (_, index) => (
          <span
            key={index}
            className={`relative aspect-[4/3] rounded-[5px] ${SERIOUS.has(index) ? "bg-[var(--color-highlight)]" : "bg-[var(--color-accent)]/25"}`}
          >
            <span className="absolute bottom-[18%] right-[13%] h-1 w-1 rounded-full bg-[var(--color-background-deep)]/60" />
          </span>
        ))}
      </div>
      <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-[13px] text-[var(--color-text-secondary)]">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-3.5 rounded-[3px] bg-[var(--color-highlight)]" />
          Serious findings: an analyst starts here
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-3.5 rounded-[3px] bg-[var(--color-accent)]/25" />
          Can wait
        </span>
      </p>
    </Frame>
  )
}

/* ── Remediation: what a clean-up removed and what a scan still finds ── */
const LEFTOVERS = [
  { name: "Ransomware binary", left: false },
  { name: "Remote access tool", left: false },
  { name: "Web shell in the web root", left: true },
  { name: "Scheduled task that fetches a script", left: true },
]

function CleanupArt() {
  return (
    <Frame title="A server after the clean-up (simplified example)">
      <ul className="grid gap-2">
        {LEFTOVERS.map((item) => (
          <li
            key={item.name}
            className={`flex items-baseline justify-between gap-3 rounded-xl border px-4 py-2 ${item.left ? "border-[var(--color-highlight)]/45 bg-[var(--color-highlight-soft)]" : "border-[var(--color-border)]"}`}
          >
            <span
              className={`text-[15px] leading-snug ${item.left ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-muted)] line-through decoration-[var(--color-text-muted)]/60"}`}
            >
              {item.name}
            </span>
            <span className={`shrink-0 text-sm ${item.left ? "text-[var(--color-highlight)]" : "text-[var(--color-text-muted)]"}`}>
              {item.left ? "still there" : "removed"}
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

/* ── Appliances: one device, two ways to its files ── */
const BOX = "flex flex-col justify-center rounded-xl border px-2 py-2.5 text-center sm:px-3"
const NEXTRON_BOX = `${BOX} border-[var(--color-accent)]/45 bg-[var(--color-accent-soft)]`

function AgentlessArt() {
  return (
    <Frame title="Two ways to an appliance's files (schematic)">
      <div className="grid grid-cols-[minmax(0,0.7fr)_auto_minmax(0,1.3fr)] items-stretch gap-x-2 gap-y-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)] sm:gap-x-2.5">
        <div className={`${BOX} row-span-2 border-[var(--color-border-strong)] bg-[var(--color-panel)]`}>
          <p className="text-[13px] leading-tight text-[var(--color-text-primary)] sm:text-[15px]">Appliance</p>
          <p className="mt-1 text-xs leading-snug text-[var(--color-text-muted)]">no agent</p>
        </div>
        <div className="flex items-center">
          <Connector label="SSH mount" back />
        </div>
        <div className={NEXTRON_BOX}>
          <p className="text-[13px] leading-tight text-[var(--color-accent)] sm:text-[15px]">THOR</p>
          <p className="mt-1 text-xs leading-snug text-[var(--color-text-secondary)]">on your workstation, once</p>
        </div>
        <div className="flex items-center">
          <Connector label="collector" />
        </div>
        <div className={NEXTRON_BOX}>
          <p className="text-[13px] leading-tight text-[var(--color-accent)] sm:text-[15px]">Thunderstorm</p>
          <p className="mt-1 text-xs leading-snug text-[var(--color-text-secondary)]">on your server, regularly</p>
        </div>
      </div>
    </Frame>
  )
}

/* ── THOR Cloud: from the link to the report ── */
function Station({ icon: Icon, label, first = false }: { icon: LucideIcon; label: string; first?: boolean }) {
  const tone = first
    ? "border-[var(--color-highlight)]/55 bg-[var(--color-highlight-soft)] text-[var(--color-highlight)]"
    : "border-[var(--color-accent)]/45 bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
  return (
    <li className="flex min-w-0 items-center gap-3.5 sm:flex-col sm:gap-0 sm:text-center">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border sm:h-14 sm:w-14 ${tone}`}>
        <Icon className="h-6 w-6" strokeWidth={1.4} />
      </span>
      <span className="text-[15px] leading-snug text-[var(--color-text-primary)] sm:mt-2.5 sm:text-[13px]">{label}</span>
    </li>
  )
}

function LinkArt() {
  return (
    <Frame title="From the link to the report (schematic)">
      <ol className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start sm:gap-0">
        <Station icon={Link2} label="You send one link" first />
        <li aria-hidden className="mt-[22px] hidden sm:block">
          <Connector />
        </li>
        <Station icon={Laptop} label="THOR scans the endpoint" />
        <li aria-hidden className="mt-[22px] hidden sm:block">
          <Connector />
        </li>
        <Station icon={FileText} label="The report is in the console" />
      </ol>
    </Frame>
  )
}

/** Keyed by the ids in use-case-data.ts. */
export const USE_CASE_ART: Record<string, () => ReactNode> = {
  "use-case-images": ImagesArt,
  "use-case-remediation": CleanupArt,
  "use-case-agentless": AgentlessArt,
  "use-case-link": LinkArt,
}
