"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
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
  /** Both again in a few words, for the cards on phones. */
  stackShort: string
  addsShort: string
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
    stackShort: "Vulnerability scanner and patch management",
    addsShort: "Nothing. We have no product here.",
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
    stackShort: "Firewall, identity, antivirus and EDR",
    addsShort: "Nothing. We don't build protection products.",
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
    stackShort: "EDR and SIEM",
    addsShort: "Our YARA and Sigma rules, for the tools you already run.",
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
    stackShort: "Usually nobody",
    addsShort: "A scan that examines the system itself for traces of an attacker.",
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
    stackShort: "Your incident response team",
    addsShort: "Scans that show how far the attacker got, response on the host, and compromise assessments as a service.",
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
    stackShort: "Backup and restore",
    addsShort: "A scan of the backup before the restore, and a second scan after the clean-up.",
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
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto block w-full max-w-[19rem] sm:max-w-[23rem] lg:max-w-none" role="group" aria-label="The six stages of the cycle">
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
        className="font-display"
        fill={STAGES[selected].part === "none" ? "var(--color-text-secondary)" : "var(--color-accent)"}
      >
        {PART_LABEL[STAGES[selected].part]}
      </text>
    </svg>
  )
}

/** What a stage has today and what Nextron adds, with the links. Shared by the desktop panel and the phone cards. */
function StageBody({ stage }: { stage: Stage }) {
  const none = stage.part === "none"
  return (
    <>
      <dl className="space-y-4 text-[15px] leading-relaxed lg:space-y-5">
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
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/** Desktop: the selected stage next to the ring. */
function StagePanel({ stage, active }: { stage: Stage; active: boolean }) {
  return (
    <div
      aria-hidden={!active}
      className={`col-start-1 row-start-1 transition-opacity duration-300 ${active ? "opacity-100" : "invisible opacity-0"}`}
    >
      <p className="text-sm text-[var(--color-text-muted)]">Stage {stage.number}</p>
      <h3 className="mt-1.5 font-display text-4xl leading-[1.05] text-[var(--color-text-primary)]">{stage.name}</h3>
      <p className="mt-2 text-lg text-[var(--color-text-secondary)]">{stage.question}</p>
      <div className="mt-6 border-t border-[var(--color-border)] pt-5">
        <StageBody stage={stage} />
      </div>
    </div>
  )
}

/** The whole ring at the size of an icon, with one segment lit. It shows a phone card's place in the cycle. */
function MiniRing({ index }: { index: number }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-11 w-11 shrink-0">
      {STAGES.map((stage, position) => {
        const lit = position === index
        const tone = TONE[stage.part]
        return (
          <path
            key={stage.number}
            d={segmentPath(position, OUTER_CORE)}
            fill={lit ? (stage.part === "none" ? "var(--color-text-secondary)" : "var(--color-accent)") : tone.fill}
            fillOpacity={lit ? 1 : Math.max(tone.opacity * 0.6, 0.12)}
          />
        )
      })}
    </svg>
  )
}

/** How a phone card is framed. The larger Nextron's part, the more mint. */
const CARD_TONE: Record<Part, string> = {
  core: "border-[var(--color-accent)]/60 bg-[var(--color-accent)]/10 shadow-[0_0_44px_-14px_var(--color-accent-glow)]",
  strong: "border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)]",
  supporting: "border-[var(--color-accent)]/25 bg-[var(--color-background-deep)]/60",
  none: "border-dashed border-[var(--color-border-strong)] bg-[var(--color-background-deep)]/40",
}

/** Phones: one stage as a card in a strip that you swipe through. Short texts, so a card fits on one screen. */
function StageCard({ stage, index, active }: { stage: Stage; index: number; active: boolean }) {
  const none = stage.part === "none"
  return (
    <article
      className={`w-[86%] shrink-0 snap-center rounded-2xl border p-4 transition-opacity duration-300 sm:w-[58%] sm:p-5 ${CARD_TONE[stage.part]} ${active ? "opacity-100" : "opacity-55"}`}
    >
      <div className="flex items-center gap-3.5">
        <MiniRing index={index} />
        <div className="min-w-0">
          <p className="text-[13px] text-[var(--color-text-muted)]">Stage {stage.number}</p>
          <p className={`text-sm ${none ? "text-[var(--color-text-secondary)]" : "text-[var(--color-accent)]"}`}>
            Nextron&apos;s part: {PART_LABEL[stage.part].toLowerCase()}
          </p>
        </div>
      </div>
      <h3 className="mt-4 font-display text-[1.875rem] leading-[1.05] text-[var(--color-text-primary)]">{stage.name}</h3>
      <p className="mt-1.5 text-[16px] leading-snug text-[var(--color-text-secondary)]">{stage.question}</p>

      <dl className="mt-4 grid gap-2 text-[15px] leading-snug">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/50 px-3.5 py-2.5">
          <dt className="text-xs text-[var(--color-text-muted)]">Your stack today</dt>
          <dd className="mt-0.5 text-[var(--color-text-secondary)]">{stage.stackShort}</dd>
        </div>
        <div
          className={`rounded-xl border px-3.5 py-2.5 ${none ? "border-dashed border-[var(--color-border-strong)]" : "border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]"}`}
        >
          <dt className={`text-xs ${none ? "text-[var(--color-text-muted)]" : "text-[var(--color-accent)]"}`}>Nextron adds</dt>
          <dd className={`mt-0.5 ${none ? "text-[var(--color-text-secondary)]" : "text-[var(--color-text-primary)]"}`}>{stage.addsShort}</dd>
          {(stage.products.length > 0 || stage.services) && (
            <dd className="mt-2.5 flex flex-wrap gap-1.5">
              {stage.products.map((id) => (
                <Link
                  key={id}
                  href={`/products#${id}`}
                  className="inline-flex rounded-full border border-[var(--color-accent)]/45 px-2.5 py-1 text-[13px] text-[var(--color-accent)]"
                >
                  {productName(id)}
                </Link>
              ))}
              {stage.services?.map((service) => (
                <span key={service} className="inline-flex rounded-full border border-[var(--color-accent)]/45 px-2.5 py-1 text-[13px] text-[var(--color-accent)]">
                  {service}
                </span>
              ))}
            </dd>
          )}
        </div>
      </dl>

      {stage.useCases.length > 0 && (
        <ul className="mt-4 space-y-2">
          {stage.useCases.map((id) => (
            <li key={id}>
              <a href={`#${id}`} className="group inline-flex items-center gap-2 text-[15px] leading-snug text-[var(--color-highlight)]">
                {useCase(id).title}
                <ArrowRight className="h-4 w-4 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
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

const CORE = STAGES.findIndex((stage) => stage.part === "core")

export function SecurityCycle() {
  // Start on the stage that the standard cycle does not have.
  const [selected, setSelected] = useState(CORE)
  // While the ring introduces itself, the highlight runs from stage 01 to the core stage.
  const [intro, setIntro] = useState<number | null>(null)
  const [height, setHeight] = useState<number>()
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  const frame = useRef<number | undefined>(undefined)

  /** Brings a phone card to the middle of the strip. Does nothing on desktop, where the strip is hidden. */
  const scrollToCard = (index: number, smooth: boolean) => {
    const track = trackRef.current
    const card = track?.children[index] as HTMLElement | undefined
    if (!track || !card || track.offsetParent === null) return false
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    track.scrollTo({
      left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2,
      behavior: smooth && !calm ? "smooth" : "auto",
    })
    return true
  }

  // Phones: start with the core stage in the middle of the strip.
  useEffect(() => {
    scrollToCard(CORE, false)
  }, [])

  // Once in view, walk the highlight around the ring to show the direction of the cycle.
  useEffect(() => {
    const node = rootRef.current
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timers: number[] = []
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        for (let step = 0; step <= CORE + 1; step++) {
          timers.push(
            window.setTimeout(() => {
              if (!touched.current) setIntro(step <= CORE ? step : null)
            }, 500 + step * 320),
          )
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  // The strip is as tall as the card in its middle, so a short stage leaves no empty space.
  useEffect(() => {
    const track = trackRef.current
    const card = track?.children[selected] as HTMLElement | undefined
    if (!track || !card || track.offsetParent === null) return
    const measure = () => setHeight(card.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(card)
    return () => observer.disconnect()
  }, [selected])

  const select = (index: number) => {
    touched.current = true
    setIntro(null)
    // On phones the strip moves, and its scroll position sets the stage.
    if (!scrollToCard(index, true)) setSelected(index)
  }

  /** The card nearest to the middle of the strip is the selected stage. */
  const onTrackScroll = () => {
    if (frame.current !== undefined) return
    frame.current = window.requestAnimationFrame(() => {
      frame.current = undefined
      const track = trackRef.current
      if (!track || track.offsetParent === null) return
      const middle = track.scrollLeft + track.clientWidth / 2
      let nearest = 0
      let distance = Infinity
      Array.from(track.children).forEach((child, index) => {
        const card = child as HTMLElement
        const gap = Math.abs(card.offsetLeft + card.clientWidth / 2 - middle)
        if (gap < distance) {
          distance = gap
          nearest = index
        }
      })
      setSelected(nearest)
    })
  }

  const shown = intro ?? selected

  return (
    <figure ref={rootRef}>
      <div className="grid items-center gap-x-14 gap-y-5 rounded-3xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-y-8 lg:px-10">
        <div>
          <Ring selected={shown} onSelect={select} />
          <p className="mt-5 hidden flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-[var(--color-text-muted)] lg:flex">
            <span className="w-full text-center">Nextron&apos;s part</span>
            {(["core", "strong", "supporting", "none"] as const).map((part) => (
              <Swatch key={part} part={part} />
            ))}
          </p>
        </div>

        {/* Desktop: all panels share one grid cell, so the height never jumps. */}
        <div className="hidden lg:grid" aria-live="polite">
          {STAGES.map((stage, index) => (
            <StagePanel key={stage.number} stage={stage} active={index === shown} />
          ))}
        </div>

        {/* Phones and tablets: the stages as a strip of cards. Swiping it turns the ring. */}
        <div className="min-w-0 lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous stage"
              disabled={selected === 0}
              onClick={() => select(selected - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-strong)] text-[var(--color-text-primary)] transition-opacity disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <p className="flex items-center gap-1.5" aria-hidden>
              {STAGES.map((stage, index) => (
                <span
                  key={stage.number}
                  className={`h-1.5 rounded-full transition-all duration-300 ${index === selected ? "w-6" : "w-1.5"} ${
                    stage.part === "none" ? "bg-[var(--color-text-muted)]" : "bg-[var(--color-accent)]"
                  } ${index === selected ? "opacity-100" : "opacity-40"}`}
                />
              ))}
            </p>
            <button
              type="button"
              aria-label="Next stage"
              disabled={selected === STAGES.length - 1}
              onClick={() => select(selected + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-strong)] text-[var(--color-text-primary)] transition-opacity disabled:opacity-30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <div
            ref={trackRef}
            onScroll={onTrackScroll}
            onTouchStart={() => {
              touched.current = true
              setIntro(null)
            }}
            style={{ height }}
            className="relative -mx-5 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto overflow-y-hidden px-[7%] transition-[height] duration-300 [scrollbar-width:none] sm:-mx-8 sm:px-[21%] [&::-webkit-scrollbar]:hidden"
          >
            {STAGES.map((stage, index) => (
              <StageCard key={stage.number} stage={stage} index={index} active={index === selected} />
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-sm leading-relaxed text-[var(--color-text-muted)]">
        <span className="hidden lg:inline">Move over a stage to see what belongs to it. </span>
        <span className="lg:hidden">Swipe the cards or tap a stage in the ring. </span>
        The stack entries are typical examples. Yours may differ.
      </figcaption>
    </figure>
  )
}
