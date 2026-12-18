import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { PageBackdrop } from "@/components/page-backdrop"
import { Reveal } from "@/components/fx/reveal"
import { ArchitectureDiagram, CaseTimeline, CorrelationPath, SpeedComparison } from "@/components/agentic-ir/diagrams"
import { COMPANY_URL } from "@/lib/site"

export const metadata: Metadata = {
  title: "Agentic IR in a Box",
  description:
    "A Labs concept for incident response in a day, not in weeks: THOR scans every affected system once, AI workers build the case through THOR Lens MCP tools, and an analyst signs it off.",
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

const sectionLabel = "font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-highlight)]"
const h2 = "font-display text-4xl leading-[1.02] tracking-tight text-[var(--color-text-primary)] sm:text-6xl"
const body = "text-[17px] leading-relaxed text-[var(--color-text-secondary)]"

const STEPS = [
  {
    title: "Collect",
    text: "THOR scans each affected system once, with the audit trail log switched on. The logs go to one IR system, as files or over the network while THOR is still running.",
    keys: [
      ["run", "thor"],
      ["flag", "--audit-trail"],
      ["time", "1 to 5 h per system"],
    ],
  },
  {
    title: "Build the case",
    text: "AI workers query, pivot and correlate the evidence of all systems through THOR Lens MCP tools. Each worker follows a workflow written by experienced incident responders.",
    keys: [
      ["via", "THOR Lens MCP"],
      ["scope", "all systems"],
      ["out", "case"],
    ],
  },
  {
    title: "Report",
    text: "The workers draft the incident report from the case. Every statement links to its evidence. An analyst reviews it, adjusts it and signs it off.",
    keys: [
      ["draft", "AI workers"],
      ["links", "evidence per step"],
      ["sign-off", "analyst"],
    ],
  },
]

const QUESTIONS = [
  { q: "Entry vector", text: "How and when did the attacker get in?", planned: false },
  { q: "Persistence", text: "How does the attacker stay in?", planned: false },
  { q: "New accounts", text: "Which accounts were created or abused?", planned: false },
  { q: "Lateral movement", text: "Which other systems did the attacker reach?", planned: true },
  { q: "Tools and malware", text: "What did the attacker bring?", planned: true },
]

const SAFETY = [
  {
    title: "No access to the affected systems",
    text: "AI workers never get admin rights on possibly compromised hosts. They only query evidence that was already collected, so an attacker on the network has no live channel to steer them.",
  },
  {
    title: "Evidence stays intact",
    text: "THOR runs once per system. The audit trail logs stay with the case and can be analyzed again at any time.",
  },
  {
    title: "Every step can be replayed",
    text: "Each worker step is a query against stored data. Analysts can repeat it and check the result before it goes into the report.",
  },
  {
    title: "Easy to approve",
    text: "Customers, insurers and legal teams only approve a scanner run, which IR firms already do today.",
  },
]

const DEPLOYMENTS = [
  {
    name: "On-prem",
    title: "Your hardware, your network",
    keys: [
      ["where", "IR firm or on site"],
      ["logs in", "local network or drive"],
      ["model", "local or cloud"],
    ],
    note: "With a local model, no data leaves the building. A local model is less capable than a cloud model.",
  },
  {
    name: "Cloud",
    title: "Scales with the case",
    keys: [
      ["where", "hosted"],
      ["logs in", "upload or network receiver"],
      ["scale", "up to about 1 TB per case"],
    ],
    note: "Large cases and many cases at once. The cloud model is stronger, but log excerpts leave the site.",
  },
]

function KeyValues({ rows }: { rows: string[][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/70 px-4 py-3 font-mono text-[13px]">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-[var(--color-text-muted)]">{k}</dt>
          <dd className="min-w-0 break-words text-[var(--color-text-primary)]">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function AgenticIrPage() {
  return (
    <div className="relative isolate">
      <PageBackdrop position="50% 40%" />

      {/* ───────────── Intro and architecture ───────────── */}
      <div className="mx-auto max-w-[75rem] px-6 pb-20 pt-32 sm:pt-36 lg:pt-40">
        <p className={`rise ${sectionLabel}`}>Labs concept · Agentic IR in a Box</p>
        <header className="mt-6 grid gap-x-16 gap-y-7 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <h1 className="rise font-display text-5xl leading-[0.95] tracking-tight text-[var(--color-text-primary)] sm:text-7xl" style={delay(60)}>
            Incident response <span className="text-sheen font-code whitespace-nowrap">in a day</span>, not in weeks
          </h1>
          <div className="rise max-w-xl space-y-4" style={delay(120)}>
            <p className="text-lg leading-relaxed text-[var(--color-text-secondary)]">
              A typical incident analysis takes one to two weeks, mostly analysts reading raw data by hand. We are working
              on a way to cut that to about one working day: THOR scans every affected system once, AI workers build the
              case from the evidence, and an analyst signs it off.
            </p>
            <p className="text-[15px] leading-relaxed text-[var(--color-text-muted)]">
              This is a concept, not a released product. The timings on this page are goals until a pilot has measured
              them.
            </p>
          </div>
        </header>
        <div className="rise mt-14" style={delay(220)}>
          <ArchitectureDiagram />
        </div>
      </div>

      {/* ───────────── The speed-up ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className={sectionLabel}>The idea</p>
              <h2 className={`mt-4 ${h2}`}>We can speed up IR. A lot.</h2>
            </div>
            <p className={`max-w-xl ${body}`}>
              The output is a case, not a list of alerts: what happened, when and where, with evidence for every step.
              Senior analysts spend their time on decisions instead of scrolling timelines, so a team can take on more
              cases and give every customer the same thorough analysis.
            </p>
          </Reveal>
          <Reveal className="mt-14">
            <SpeedComparison />
          </Reveal>
        </div>
      </section>

      {/* ───────────── Three steps ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className={sectionLabel}>How it works</p>
            <h2 className={`mt-4 ${h2}`}>Three steps in one system</h2>
          </Reveal>
          <ol className="mt-14 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 90} className="flex flex-col rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-panel)]/70 p-6">
                <p className="font-mono text-[12px] text-[var(--color-accent)]">0{index + 1}</p>
                <p className="mt-2 font-display text-2xl text-[var(--color-text-primary)]">{step.title}</p>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{step.text}</p>
                <div className="mt-6">
                  <KeyValues rows={step.keys} />
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── The audit trail log ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-2">
          <Reveal>
            <p className={sectionLabel}>The input</p>
            <h2 className={`mt-4 ${h2}`}>One scan per system. Every detail recorded.</h2>
            <p className={`mt-6 max-w-xl ${body}`}>
              The audit trail log is a forensic extract of a system: everything an analyst would read from a disk image,
              except the file contents. THOR writes one per system during a single scan, 2 to 4 GB unzipped.
            </p>
          </Reveal>
          <Reveal delay={100} className="space-y-8">
            <div>
              <p className="text-lg font-medium text-[var(--color-text-primary)]">What it records</p>
              <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                <li>Files, processes, services, registry entries and log entries, with path, size, hashes and timestamps.</li>
                <li>The objects THOR examined without a hit, not only the findings.</li>
                <li>References between objects, for example an archive and the files extracted from it.</li>
                <li>THOR&apos;s findings on top, each with level, rule and score.</li>
              </ul>
            </div>
            <div className="grid gap-6 border-t border-[var(--color-border)] pt-8 sm:grid-cols-2">
              <div>
                <p className="text-lg font-medium text-[var(--color-text-primary)]">Pre-scored by THOR</p>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  Nextron&apos;s YARA, Sigma and IOC rules score every finding. Workers start from a ranked list, not from
                  millions of neutral rows.
                </p>
              </div>
              <div>
                <p className="text-lg font-medium text-[var(--color-text-primary)]">Lighter than a disk image</p>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  No file contents and no raw artifacts to parse, unlike a triage collection. Structured objects give
                  the workers concrete things to query and follow.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────── AI workers and correlation ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className={sectionLabel}>AI workers</p>
              <h2 className={`mt-4 ${h2}`}>A team of investigators, working in parallel</h2>
            </div>
            <p className={`max-w-xl ${body}`}>
              Every report answers the same questions, and each question gets its own worker. All of them run at the
              same time. Each worker follows a workflow that encodes how senior responders approach that question: where
              to look first, which pivots to try and what counts as proof.
            </p>
          </Reveal>
          <Reveal className="mt-14">
            <ul className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
              {QUESTIONS.map((item) => (
                <li key={item.q} className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr_auto] sm:items-baseline sm:gap-6">
                  <p className="font-mono text-[14px] text-[var(--color-text-primary)]">{item.q}</p>
                  <p className="text-[15px] text-[var(--color-text-secondary)]">{item.text}</p>
                  <p
                    className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                      item.planned ? "text-[var(--color-text-muted)]" : "text-[var(--color-accent)]"
                    }`}
                  >
                    {item.planned ? "planned" : "worker"}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="mt-20">
            <h3 className="font-display text-3xl leading-tight text-[var(--color-text-primary)] sm:text-4xl">
              Correlation builds the case
            </h3>
            <p className={`mt-4 max-w-2xl ${body}`}>
              A detection is a starting point. The audit trail also keeps quieter activity, so workers can uncover attack
              steps that produced no finding and place every event on one timeline across systems.
            </p>
            <div className="mt-10">
              <CorrelationPath />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────── Safety ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <p className={sectionLabel}>Why it is safe</p>
            <h2 className={`mt-4 ${h2}`}>The evidence comes to the analysis</h2>
            <p className={`mt-6 max-w-md ${body}`}>
              The trade-off: workers only see what THOR recorded. If a case needs more data, a follow-up scan collects
              it.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {SAFETY.map((item) => (
                <li key={item.title} className="border-t border-[var(--color-accent)]/30 pt-5">
                  <p className="text-lg font-medium text-[var(--color-text-primary)]">{item.title}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{item.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ───────────── Timeline ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className={sectionLabel}>One case</p>
              <h2 className={`mt-4 ${h2}`}>About 10 hours from scan to report</h2>
            </div>
            <p className={`max-w-xl ${body}`}>
              Workers start on the first logs while slower hosts are still scanning, so the slowest host sets the pace.
              Without that rolling start, a five-hour scan pushes a case to about 13 hours. Only the scan times are
              measured today.
            </p>
          </Reveal>
          <Reveal className="mt-14">
            <CaseTimeline />
          </Reveal>
        </div>
      </section>

      {/* ───────────── Deployment ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className={sectionLabel}>Deployment</p>
              <h2 className={`mt-4 ${h2}`}>One concept, two ways to run it</h2>
            </div>
            <p className={`max-w-xl ${body}`}>
              The IR system runs on a strong server at the IR firm or on site, or in the cloud. The same workers,
              workflows and reports run on both, and the model is chosen per case.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {DEPLOYMENTS.map((mode, index) => (
              <Reveal
                key={mode.name}
                delay={index * 90}
                className={`rounded-[1.5rem] border p-6 sm:p-8 ${
                  index === 1
                    ? "border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)]"
                    : "border-[var(--color-border)] bg-[var(--color-panel)]/70"
                }`}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">{mode.name}</p>
                <p className="mt-2 font-display text-2xl text-[var(--color-text-primary)]">{mode.title}</p>
                <div className="mt-5">
                  <KeyValues rows={mode.keys} />
                </div>
                <p className="mt-5 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{mode.note}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Pilot partners ───────────── */}
      <section className="px-6 pb-8">
        <Reveal className="mx-auto max-w-6xl">
          <div className="rounded-[2rem] border border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] p-7 sm:p-12">
            <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2 lg:items-end">
              <div>
                <p className="text-[15px] text-[var(--color-accent)]">For IR firms and CSIRTs</p>
                <h2 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-[var(--color-text-primary)] sm:text-5xl">
                  Become a <span className="text-sheen font-code whitespace-nowrap">pilot partner</span>
                </h2>
              </div>
              <div className="max-w-xl space-y-6">
                <p className={body}>
                  We are looking for incident response teams whose limit is analyst hours, not tools, to run the concept
                  on real cases with us. The audit trail and THOR Lens already exist: you can try the investigation
                  side on your own scans today.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`${COMPANY_URL}/get-started/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full bg-[var(--color-highlight)] px-6 py-3.5 text-sm font-medium text-[var(--color-highlight-ink)] shadow-[0_0_50px_-8px_var(--color-highlight-glow)] transition-all duration-300 hover:shadow-[0_0_60px_0_var(--color-highlight-glow)]"
                  >
                    Talk to us
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  <Link
                    href="/projects/thor-lens"
                    className="group inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-black/45 px-6 py-3.5 text-sm text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-highlight)]/50 hover:text-[var(--color-highlight)]"
                  >
                    Try THOR Lens
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
