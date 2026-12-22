import type { ReactNode } from "react"
import { Check, Laptop, Link2, Search, Server, type LucideIcon } from "lucide-react"

/*
 * One emblem per use case: the thing you examine in a neutral color, and a mint badge for what the scan does to it.
 * They are symbols to tell the four cards apart at a glance, so they carry no text and no data.
 */

const ICON = "h-12 w-12 sm:h-14 sm:w-14"
const STROKE = 1.25

function Emblem({ badge: Badge, children }: { badge: LucideIcon; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-line-strong bg-gradient-to-br from-accent-soft to-base/70 text-fg sm:h-24 sm:w-24"
    >
      {children}
      <span className="absolute -bottom-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full border-4 border-panel bg-accent text-[var(--color-base)]">
        <Badge className="h-5 w-5" strokeWidth={2.4} />
      </span>
    </span>
  )
}

/** Three drives on top of each other, the top one put down askew. Drawn on the 24 unit grid of the other icons. */
function DrivePile() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={ICON}
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-5 10.5 5)">
        <rect x="2" y="2.25" width="17" height="5.5" rx="1.5" />
        <path d="M5.25 5h.01M8.25 5h.01" />
      </g>
      <rect x="4.5" y="9.5" width="17.5" height="5.5" rx="1.5" />
      <path d="M7.75 12.25h.01M10.75 12.25h.01" />
      <rect x="2.5" y="16.25" width="18.5" height="5.5" rx="1.5" />
      <path d="M5.75 19h.01M8.75 19h.01" />
    </svg>
  )
}

/** A flat rack unit seen from the front: four network ports and a status light. */
function RackUnit() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={ICON}
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1.5" y="7.5" width="21" height="9" rx="1.75" />
      <g fill="currentColor" stroke="none">
        <rect x="4.4" y="10.8" width="2.4" height="2.4" rx="0.4" />
        <rect x="8" y="10.8" width="2.4" height="2.4" rx="0.4" />
        <rect x="11.6" y="10.8" width="2.4" height="2.4" rx="0.4" />
        <rect x="15.2" y="10.8" width="2.4" height="2.4" rx="0.4" />
      </g>
      <path d="M20 12h.01" />
    </svg>
  )
}

function ImagesArt() {
  return (
    <Emblem badge={Search}>
      <DrivePile />
    </Emblem>
  )
}

function CleanupArt() {
  return (
    <Emblem badge={Check}>
      <Server className={ICON} strokeWidth={STROKE} />
    </Emblem>
  )
}

function AgentlessArt() {
  return (
    <Emblem badge={Check}>
      <RackUnit />
    </Emblem>
  )
}

function LinkArt() {
  return (
    <Emblem badge={Link2}>
      <Laptop className={ICON} strokeWidth={STROKE} />
    </Emblem>
  )
}

/** Keyed by the ids in use-case-data.ts. */
export const USE_CASE_ART: Record<string, () => ReactNode> = {
  "use-case-images": ImagesArt,
  "use-case-remediation": CleanupArt,
  "use-case-agentless": AgentlessArt,
  "use-case-link": LinkArt,
}
