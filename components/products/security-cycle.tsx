"use client"

import { useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { USE_CASES } from "@/components/products/use-case-data"
import { PRODUCTS } from "@/lib/products"

/*
 * The security cycle as a ring. The stages follow the NIST Cybersecurity Framework, with "Assess compromise"
 * added between detect and respond. Each stage says what a usual stack has there and what Nextron adds.
 * The segments are weighted on purpose: two stages have no Nextron product, and the ring shows that.
 */

type Part = "core" | "strong" | "supporting" | "none"

interface Stage {
  number: string
  name: string
  /** The name as lines for the ring. */
  lines: string[]
  question: string
  part: Part
  stack: string
  adds: string
  /** Ids from lib/products.ts. */
  products: string[]
  /** Offers that have no section on this page. */
  services?: string[]
  /** Ids from use-case-data.ts. */
  useCases: string[]
}

const STAGES: Stage[] = [
  {
    number: "01",
    name: "Manage exposure",
    lines: ["Manage", "exposure"],
    question: "What is exposed?",
    part: "none",
    stack: "Asset inventory, vulnerability scanner and patch management.",
    adds: "Nothing. We have no product for this stage.",
    products: [],
    useCases: [],
  },
  {
    number: "02",
    name: "Protect",
    lines: ["Protect"],
    question: "How do we keep attackers out?",
    part: "none",
    stack: "Firewall, identity and access management, antivirus and the blocking side of your EDR.",
    adds: "Nothing. We don't build protection products.",
    products: [],
    useCases: [],
  },
  {
    number: "03",
    name: "Detect",
    lines: ["Detect"],
    question: "Is something happening right now?",
    part: "supporting",
    stack: "EDR and SIEM, watched by your SOC.",
    adds: "Detection content for the tools you already run. Valhalla delivers our YARA and Sigma rules to your scanners and your SIEM. Aurora matches Sigma rules on Windows endpoints as events happen.",
    products: ["valhalla", "aurora"],
    useCases: [],
  },
  {
    number: "04",
    name: "Assess compromise",
    lines: ["Assess", "compromise"],
    question: "Has somebody already been here?",
    part: "core",
    stack: "Usually nobody. An EDR and a SIEM report what they saw happen. They don't examine the systems themselves.",
    adds: "This is what we build. THOR examines a system for traces of an attacker. THOR Cloud or Management Center run it on many systems, and THOR Thunderstorm covers the ones that can't run an agent.",
    products: ["thor", "thor-cloud", "management-center", "thor-thunderstorm"],
    useCases: ["use-case-link", "use-case-agentless"],
  },
  {
    number: "05",
    name: "Respond",
    lines: ["Respond"],
    question: "How far did the attacker get?",
    part: "strong",
    stack: "Your incident response team, and the isolation features of your EDR.",
    adds: "Scans show which systems the attacker touched and what is left on them. THOR Forensic Lab works through the disk images of an investigation. With Management Center you can collect evidence, isolate a host or run a playbook. Nextron Managed Service offers compromise assessments as a service, done with the same products.",
    products: ["thor", "thor-forensic-lab", "management-center"],
    services: ["Nextron Managed Service"],
    useCases: ["use-case-images"],
  },
  {
    number: "06",
    name: "Recover",
    lines: ["Recover"],
    question: "Is anything left?",
    part: "strong",
    stack: "Backup and restore, rebuilds and patching.",
    adds: "A scan of the backup before the restore, with THOR Forensic Lab. A second scan of the cleaned systems, with THOR. Hardening the systems afterwards stays with you.",
    products: ["thor-forensic-lab", "thor"],
    useCases: ["use-case-remediation"],
  },
]

const PART_LABEL: Record<Part, string> = { core: "Core", strong: "Strong", supporting: "Supporting", none: "None" }

/** How a segment is filled. The darker the mint, the larger Nextron's part. */
const TONE: Record<Part, { fill: string; opacity: number; text: string }> = {
  core: { fill: "var(--color-accent)", opacity: 1, text: "var(--color-background-deep)" },
  strong: { fill: "var(--color-accent)", opacity: 0.38, text: "var(--color-text-primary)" },
  supporting: { fill: "var(--color-accent)", opacity: 0.17, text: "var(--color-text-primary)" },
  none: { fill: "var(--color-text-muted)", opacity: 0.07, text: "var(--color-text-secondary)" },
}

const SHORT_NAMES: Record<string, string> = { "management-center": "Management Center" }

function productName(id: string) {
  const product = PRODUCTS.find((entry) => entry.id === id)
  if (!product) throw new Error(`components/products/security-cycle.tsx: unknown product "${id}"`)
  return SHORT_NAMES[id] ?? product.name
}

function useCase(id: string) {
  const entry = USE_CASES.find((item) => item.id === id)
  if (!entry) throw new Error(`components/products/security-cycle.tsx: unknown use case "${id}"`)
  return entry
}

// ── Ring geometry. Angles are degrees, clockwise from the top. ──
const SIZE = 400
const CENTER = SIZE / 2
const INNER = 96
const OUTER = 180
const OUTER_CORE = 190
const SWEEP = 360 / STAGES.length
const GAP = 2.4
const POP = 6

function point(radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180
  return `${(CENTER + radius * Math.sin(radians)).toFixed(2)} ${(CENTER - radius * Math.cos(radians)).toFixed(2)}`
}

function segmentPath(index: number, outer: number) {
  const from = index * SWEEP + GAP / 2
  const to = (index + 1) * SWEEP - GAP / 2
  return [
    `M ${point(outer, from)}`,
    `A ${outer} ${outer} 0 0 1 ${point(outer, to)}`,
    `L ${point(INNER, to)}`,
    `A ${INNER} ${INNER} 0 0 0 ${point(INNER, from)}`,
    "Z",
  ].join(" ")
}

function Ring({ selected, onSelect }: { selected: number; onSelect: (index: number) => void }) {
  const onKey = (event: KeyboardEvent, index: number) => {
    if (event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    onSelect(index)
  }
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto block w-full max-w-[23rem] lg:max-w-none" role="group" aria-label="The six stages of the cycle">
      {STAGES.map((stage, index) => {
        const active = index === selected
        const tone = TONE[stage.part]
        const outer = stage.part === "core" ? OUTER_CORE : OUTER
        const middle = ((index + 0.5) * SWEEP * Math.PI) / 180
        const radius = (INNER + outer) / 2
        const x = CENTER + radius * Math.sin(middle)
        const y = CENTER - radius * Math.cos(middle)
        const top = y - (stage.lines.length - 1) * 8.5
        const pop = active ? `translate(${(POP * Math.sin(middle)).toFixed(2)}px, ${(-POP * Math.cos(middle)).toFixed(2)}px)` : "none"
        return (
          <g
            key={stage.number}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            aria-label={`Stage ${stage.number}, ${stage.name}. Nextron's part: ${PART_LABEL[stage.part]}`}
            onMouseEnter={() => onSelect(index)}
            onFocus={() => onSelect(index)}
            onClick={() => onSelect(index)}
            onKeyDown={(event) => onKey(event, index)}
            className="cursor-pointer outline-none transition-transform duration-300"
            style={{ transform: pop }}
          >
            <path
              d={segmentPath(index, outer)}
              fill={tone.fill}
              fillOpacity={tone.opacity}
              stroke={active ? "var(--color-text-primary)" : stage.part === "none" ? "var(--color-border-strong)" : "var(--color-accent)"}
              strokeOpacity={active ? 1 : stage.part === "none" ? 1 : 0.45}
              strokeWidth={active ? 2 : 1}
              className="transition-[stroke,stroke-opacity] duration-300"
            />
            <text x={x} y={top - 9} textAnchor="middle" fontSize="11" letterSpacing="0.08em" fill={tone.text} fillOpacity={0.7}>
              {stage.number}
            </text>
            {stage.lines.map((line, row) => (
              <text key={line} x={x} y={top + 9 + row * 17} textAnchor="middle" fontSize="15" fontWeight={500} fill={tone.text}>
                {line}
              </text>
            ))}
          </g>
        )
      })}
      <text x={CENTER} y={CENTER - 14} textAnchor="middle" fontSize="12" fill="var(--color-text-muted)">
        Nextron&apos;s part
      </text>
      <text
        x={CENTER}
        y={CENTER + 22}
        textAnchor="middle"
        fontSize="34"
        className="font-serif"
        fill={STAGES[selected].part === "none" ? "var(--color-text-secondary)" : "var(--color-accent)"}
      >
        {PART_LABEL[STAGES[selected].part]}
      </text>
    </svg>
  )
}

function StagePanel({ stage, active }: { stage: Stage; active: boolean }) {
  const none = stage.part === "none"
  return (
    <div
      aria-hidden={!active}
      className={`col-start-1 row-start-1 transition-opacity duration-300 ${active ? "opacity-100" : "invisible opacity-0"}`}
    >
      <p className="text-sm text-[var(--color-text-muted)]">Stage {stage.number}</p>
      <h3 className="mt-1.5 font-serif text-4xl leading-[1.05] text-[var(--color-text-primary)]">{stage.name}</h3>
      <p className="mt-2 text-lg text-[var(--color-text-secondary)]">{stage.question}</p>

      <dl className="mt-6 space-y-5 border-t border-[var(--color-border)] pt-5 text-[15px] leading-relaxed">
        <div>
          <dt className="text-sm text-[var(--color-text-muted)]">Your stack today</dt>
          <dd className="mt-1 text-[var(--color-text-secondary)]">{stage.stack}</dd>
        </div>
        <div>
          <dt className={`text-sm ${none ? "text-[var(--color-text-muted)]" : "text-[var(--color-accent)]"}`}>Nextron adds</dt>
          <dd className={`mt-1 ${none ? "text-[var(--color-text-secondary)]" : "text-[var(--color-text-primary)]"}`}>{stage.adds}</dd>
        </div>
      </dl>

      {(stage.products.length > 0 || stage.services) && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {stage.products.map((id) => (
            <li key={id}>
              <Link
                href={`/products#${id}`}
                className="inline-flex rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] px-3.5 py-1.5 text-sm text-[var(--color-accent)] transition-colors duration-300 hover:border-[var(--color-accent)]"
              >
                {productName(id)}
              </Link>
            </li>
          ))}
          {stage.services?.map((service) => (
            <li key={service} className="inline-flex rounded-full border border-[var(--color-accent)]/40 px-3.5 py-1.5 text-sm text-[var(--color-accent)]">
              {service}
            </li>
          ))}
        </ul>
      )}

      {stage.useCases.length > 0 && (
        <ul className="mt-5 space-y-2">
          {stage.useCases.map((id) => (
            <li key={id}>
              <a href={`#${id}`} className="group inline-flex items-center gap-2 text-[15px] text-[var(--color-highlight)]">
                {useCase(id).title}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Swatch({ part }: { part: Part }) {
  const tone = TONE[part]
  return (
    <span className="inline-flex items-center gap-2">
      <svg aria-hidden viewBox="0 0 14 14" className="h-3.5 w-3.5">
        <rect
          x="0.5"
          y="0.5"
          width="13"
          height="13"
          rx="3"
          fill={tone.fill}
          fillOpacity={tone.opacity}
          stroke={part === "none" ? "var(--color-border-strong)" : "var(--color-accent)"}
          strokeOpacity={part === "none" ? 1 : 0.45}
        />
      </svg>
      {PART_LABEL[part]}
    </span>
  )
}

export function SecurityCycle() {
  // Start on the stage that the standard cycle does not have.
  const [selected, setSelected] = useState(STAGES.findIndex((stage) => stage.part === "core"))

  return (
    <figure>
      <div className="grid items-center gap-x-14 gap-y-8 rounded-3xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:px-10">
        <div>
          <Ring selected={selected} onSelect={setSelected} />
          <p className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-2 text-[13px] sm:gap-x-5 text-[var(--color-text-muted)]">
            <span className="w-full text-center">Nextron&apos;s part</span>
            {(["core", "strong", "supporting", "none"] as const).map((part) => (
              <Swatch key={part} part={part} />
            ))}
          </p>
        </div>
        {/* All panels share one grid cell, so the height never jumps. */}
        <div className="grid" aria-live="polite">
          {STAGES.map((stage, index) => (
            <StagePanel key={stage.number} stage={stage} active={index === selected} />
          ))}
        </div>
      </div>
      <figcaption className="mt-4 text-sm leading-relaxed text-[var(--color-text-muted)]">
        <span className="hidden lg:inline">Move over a stage to see what belongs to it. </span>
        <span className="lg:hidden">Tap a stage to see what belongs to it. </span>
        The stack entries are typical examples. Yours may differ.
      </figcaption>
    </figure>
  )
}
