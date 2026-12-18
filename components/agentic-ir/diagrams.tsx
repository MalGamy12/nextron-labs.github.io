import { ArrowDown, ArrowRight } from "lucide-react"

const label = "font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]"

/* ───────────── Architecture: systems → IR system → case ───────────── */

const HOSTS = [
  { name: "srv-web-01", state: "sent" },
  { name: "srv-dc-02", state: "sent" },
  { name: "ws-finance-07", state: "scanning" },
  { name: "build-linux-04", state: "scanning" },
]

const IR_PARTS = [
  { title: "Fast data store", text: "All audit trail logs of the case, usually 5 GB to 1 TB" },
  { title: "THOR Lens", text: "Query service: web UI for analysts, MCP tools for agents" },
  { title: "AI workers", text: "Investigate, correlate across systems, build the case" },
]

function Flow({ text }: { text: string }) {
  return (
    <div className="flex flex-row items-center justify-center gap-3 py-1 xl:flex-col xl:gap-2 xl:px-1 xl:py-0">
      <ArrowDown className="h-4 w-4 text-[var(--color-accent)] xl:hidden" aria-hidden />
      <ArrowRight className="hidden h-4 w-4 text-[var(--color-accent)] xl:block" aria-hidden />
      <span className="max-w-[9rem] font-mono text-[10px] uppercase leading-relaxed tracking-[0.15em] text-[var(--color-text-muted)] xl:max-w-[7rem] xl:text-center">
        {text}
      </span>
    </div>
  )
}

export function ArchitectureDiagram() {
  return (
    <figure>
      <div className="mx-auto grid max-w-2xl gap-3 xl:max-w-none xl:grid-cols-[1fr_auto_1.35fr_auto_1fr] xl:items-center">
        {/* Affected systems */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/80 p-5">
          <p className={label}>Affected systems</p>
          <ul className="mt-4 space-y-2 font-mono text-[13px]">
            {HOSTS.map((host) => (
              <li key={host.name} className="flex items-center justify-between gap-3">
                <span className="text-[var(--color-text-secondary)]">{host.name}</span>
                <span
                  className={`text-[11px] ${host.state === "sent" ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]"}`}
                >
                  {host.state}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-[var(--color-border)] pt-3 font-mono text-[12px] text-[var(--color-text-muted)]">
            thor --audit-trail
          </p>
        </div>

        <Flow text="Audit trail logs, 2 to 4 GB each" />

        {/* IR system */}
        <div className="rounded-2xl border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] p-5 shadow-[0_0_60px_-20px_var(--color-accent-glow)]">
          <div className="flex items-baseline justify-between gap-3">
            <p className={label}>IR system</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-text-muted)]">on-prem or cloud</p>
          </div>
          <ul className="mt-4 space-y-2">
            {IR_PARTS.map((part) => (
              <li key={part.title} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/70 px-4 py-3">
                <p className="text-[15px] font-medium text-[var(--color-text-primary)]">{part.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[var(--color-text-secondary)]">{part.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <Flow text="Draft with evidence" />

        {/* Case and report */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/80 p-5">
          <p className={label}>Case and report</p>
          <ul className="mt-4 space-y-2 font-mono text-[13px] text-[var(--color-text-secondary)]">
            <li>what happened</li>
            <li>when</li>
            <li>where</li>
            <li>evidence for each step</li>
          </ul>
          <p className="mt-4 border-t border-[var(--color-border)] pt-3 text-[13px] text-[var(--color-highlight)]">
            Analyst reviews and signs off
          </p>
        </div>
      </div>
      <figcaption className="mx-auto mt-4 max-w-2xl text-[13px] xl:max-w-none text-[var(--color-text-muted)]">
        Every affected system sends its audit trail log to one case. Analysts and AI workers query the same stored
        evidence. Host names are invented.
      </figcaption>
    </figure>
  )
}

/* ───────────── Today vs. with the IR system ───────────── */

function TodayArt() {
  // A grid of systems, each read by hand; a few hold the traces that matter.
  const hits = new Set([9, 15, 34])
  return (
    <svg viewBox="0 0 260 64" className="h-auto w-full max-w-[260px]" aria-hidden>
      {Array.from({ length: 39 }, (_, i) => {
        const x = (i % 13) * 20 + 2
        const y = Math.floor(i / 13) * 22 + 2
        return hits.has(i) ? (
          <g key={i}>
            <rect x={x} y={y} width="14" height="14" rx="3" fill="none" stroke="var(--color-highlight)" strokeOpacity="0.7" />
            <circle cx={x + 7} cy={y + 7} r="3" fill="var(--color-highlight)" />
          </g>
        ) : (
          <rect key={i} x={x} y={y} width="14" height="14" rx="3" fill="none" stroke="rgba(255,255,255,0.2)" />
        )
      })}
    </svg>
  )
}

function WithArt() {
  // One case at the centre, workers fanning out to the evidence of all systems at once.
  const ends = [
    [250, 6], [236, 18], [252, 30], [226, 40], [246, 52], [214, 60], [198, 4], [180, 22], [204, 34], [170, 48], [156, 12], [150, 58],
  ]
  const hits = new Set([3, 8])
  return (
    <svg viewBox="0 0 260 64" className="h-auto w-full max-w-[260px]" aria-hidden>
      {ends.map(([x, y], i) => (
        <g key={i}>
          <line x1="14" y1="32" x2={x} y2={y} stroke="var(--color-accent)" strokeOpacity="0.45" strokeWidth="1" />
          <circle cx={x} cy={y} r={hits.has(i) ? 3.5 : 2} fill={hits.has(i) ? "var(--color-highlight)" : "var(--color-accent)"} />
        </g>
      ))}
      <rect x="4" y="22" width="20" height="20" rx="4" fill="var(--color-accent)" />
    </svg>
  )
}

export function SpeedComparison() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-panel)]/70 p-6 sm:p-8">
        <p className={label}>Today</p>
        <div className="mt-6">
          <TodayArt />
        </div>
        <p className="mt-6 font-display text-3xl text-[var(--color-text-primary)] sm:text-4xl">1 to 2 weeks</p>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
          Analysts collect, parse and correlate raw data by hand, one system after the other.
        </p>
      </div>
      <div className="rounded-[1.5rem] border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-accent)]">The goal</p>
        <div className="mt-6">
          <WithArt />
        </div>
        <p className="mt-6 font-display text-3xl text-[var(--color-text-primary)] sm:text-4xl">About one working day</p>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
          Parallel scans, AI workers that build the case, one analyst who reviews and signs off.
        </p>
      </div>
    </div>
  )
}

/* ───────────── Correlation: from one finding to a case ───────────── */

const PATH_STEPS = [
  {
    title: "THOR detects a web shell",
    text: "The finding gives the workers an object, the reasons for the score and a concrete place to begin.",
  },
  {
    title: "The audit trail adds context",
    text: "Related log entries around it include a discovery command such as whoami, which caused no finding by itself.",
  },
  {
    title: "Correlation rebuilds the attack",
    text: "Path, references and event content tie the command to the same attack, on one timeline across systems.",
  },
]

export function CorrelationPath() {
  // Positions in percent of the width, so the labels keep their size on every screen.
  const quiet = [2.4, 6, 30, 36, 42, 47.2, 70.4, 76, 82.4, 97.6]
  const dot = "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
  const tag = "absolute top-full mt-3 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] sm:text-[11px]"
  return (
    <figure>
      <p className={label}>Illustrative investigation path</p>
      <div className="relative mt-4 h-28" role="img" aria-label="A web shell finding, a quiet whoami event and the reconstructed attack sequence on one timeline">
        {/* Arc between the finding and the quiet event */}
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-0 top-6 h-[38px] w-full" aria-hidden>
          <path
            d="M 18.6 40 Q 36 -8 53.6 38"
            fill="none"
            stroke="var(--color-accent)"
            strokeOpacity="0.8"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <p className="absolute left-[36%] top-0 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--color-accent)]">
          verified relationship
        </p>
        {/* Time axis */}
        <div className="absolute inset-x-0 top-[72px]">
          <div className="absolute inset-x-0 h-px bg-white/15" />
          <div className="absolute left-[17.6%] right-[12%] h-0.5 -translate-y-1/4 bg-[var(--color-accent)]" />
          {quiet.map((x) => (
            <span key={x} className={`${dot} h-1 w-1 bg-white/30`} style={{ left: `${x}%` }} />
          ))}
          <span className={`${dot} left-[17.6%] h-6 w-6 border border-[var(--color-highlight)]/60`} />
          <span className={`${dot} left-[17.6%] h-2.5 w-2.5 bg-[var(--color-highlight)]`} />
          <span className={`${dot} left-[54.4%] h-4 w-4 border border-dashed border-[var(--color-accent)]`} />
          <span className={`${dot} left-[54.4%] h-2 w-2 bg-[var(--color-accent)]`} />
          <span className="absolute left-[88%] top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-[var(--color-accent)]" />
          <span className={`${tag} left-[17.6%] -translate-x-1/2 text-[var(--color-highlight)]`}>web shell</span>
          <span className={`${tag} left-[54.4%] -translate-x-1/2 text-[var(--color-text-secondary)]`}>whoami</span>
          <span className={`${tag} right-0 text-right text-[var(--color-text-secondary)] max-sm:w-[4.5rem] max-sm:whitespace-normal`}>attack sequence</span>
        </div>
      </div>
      <ol className="mt-8 grid gap-8 border-t border-[var(--color-border)] pt-8 md:grid-cols-3">
        {PATH_STEPS.map((step, index) => (
          <li key={step.title}>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--color-accent)]/40 font-mono text-[11px] text-[var(--color-accent)]">
              {index + 1}
            </span>
            <p className="mt-3 text-lg font-medium text-[var(--color-text-primary)]">{step.title}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{step.text}</p>
          </li>
        ))}
      </ol>
    </figure>
  )
}

/* ───────────── Timeline of one case (estimate) ───────────── */

const PHASES = [
  { name: "THOR scans all affected systems in parallel", from: 0, to: 5, measured: true },
  { name: "Logs arrive and are ingested", from: 1, to: 6, measured: false },
  { name: "AI workers build the case", from: 1.5, to: 7.5, measured: false },
  { name: "Workers draft the report", from: 7.5, to: 8.5, measured: false },
  { name: "Analyst review and sign-off", from: 8.5, to: 10, measured: false },
]
const HOURS = 10

export function CaseTimeline() {
  return (
    <figure className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-panel)]/70 p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className={label}>One case, hours from start</p>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-highlight)]">Estimate</p>
      </div>
      <ol className="mt-6 space-y-4">
        {PHASES.map((phase) => (
          <li key={phase.name} className="grid gap-1.5 sm:grid-cols-[15rem_1fr] sm:items-center sm:gap-6">
            <p className="text-[14px] leading-snug text-[var(--color-text-secondary)]">{phase.name}</p>
            <div className="relative h-3 rounded-full bg-white/[0.04]">
              <div
                className={`absolute inset-y-0 rounded-full ${
                  phase.measured
                    ? "bg-[var(--color-accent)]"
                    : "border border-dashed border-[var(--color-accent)]/70 bg-[var(--color-accent)]/15"
                }`}
                style={{ left: `${(phase.from / HOURS) * 100}%`, width: `${((phase.to - phase.from) / HOURS) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 grid sm:grid-cols-[15rem_1fr] sm:gap-6">
        <div />
        <div className="flex justify-between font-mono text-[11px] text-[var(--color-text-muted)]">
          {[0, 2, 4, 6, 8, 10].map((h) => (
            <span key={h}>{h} h</span>
          ))}
        </div>
      </div>
      <figcaption className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[var(--color-text-muted)]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-5 rounded-full bg-[var(--color-accent)]" /> From THOR scans today: 1 to 5 hours per system
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-5 rounded-full border border-dashed border-[var(--color-accent)]/70 bg-[var(--color-accent)]/15" />{" "}
          Estimate, to be measured in a pilot
        </span>
      </figcaption>
    </figure>
  )
}
