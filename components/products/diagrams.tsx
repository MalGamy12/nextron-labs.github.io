import type { ReactNode } from "react"

/* One small illustration per product. Plain HTML so they reflow on phones and stay readable for screen readers. */

/** Marks the hits: what a reader should look at first. */
const HIT = "var(--color-highlight)"

function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <figure className={`rounded-3xl border border-[var(--color-border-strong)] bg-[var(--color-panel)]/70 p-5 sm:p-7 ${className}`}>
      <figcaption className="mb-5 text-sm text-[var(--color-text-muted)]">{title}</figcaption>
      {children}
    </figure>
  )
}

/** Vertical or horizontal connector with an arrow head and an optional label. */
function Arrow({ label, up = false }: { label: string; up?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
      <svg viewBox="0 0 12 36" className={`h-9 w-3 shrink-0 text-[var(--color-accent)] ${up ? "rotate-180" : ""}`} aria-hidden>
        <path d="M6 0v33M1.5 28.5 6 34l4.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      {label}
    </span>
  )
}

/* ── THOR: findings with reasons ── */
const FINDINGS = [
  {
    score: 90,
    object: "C:\\inetpub\\wwwroot\\img\\thumb.aspx",
    reason: "Obfuscated web shell in the web root",
  },
  {
    score: 85,
    object: "C:\\PerfLogs\\svc.exe",
    reason: "PsExec under another name, in an unusual folder",
  },
  {
    score: 70,
    object: "C:\\Windows\\Temp\\o.txt",
    reason: "Output of a password dumper. The tool itself is already gone",
  },
]

function ThorDiagram() {
  return (
    <Panel title="What a scan could report (simplified example)">
      <ul className="space-y-3">
        {FINDINGS.map((finding) => (
          <li
            key={finding.object}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/70 p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="min-w-0 break-all font-mono text-[13px] leading-relaxed text-[var(--color-text-primary)]">
                {finding.object}
              </p>
              <p className="shrink-0 text-sm" style={{ color: HIT }}>
                Score {finding.score}
              </p>
            </div>
            <p className="mt-1.5 text-[15px] leading-snug text-[var(--color-text-secondary)]">{finding.reason}</p>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/* ── Forensic Lab: the pile, sorted ── */
const EVIDENCE = [
  { name: "WKS-014.E01", findings: 23 },
  { name: "SRV-WEB2.vmdk", findings: 9 },
  { name: "WKS-003.E01", findings: 2 },
  { name: "backup-0412.vhdx", findings: 1 },
  { name: "WKS-021.E01", findings: 0 },
]

function LabDiagram() {
  return (
    <Panel title="Five images, sorted by what THOR found (example)">
      <ol className="space-y-4">
        {EVIDENCE.map((item, index) => (
          <li key={item.name}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-mono text-[13px] text-[var(--color-text-primary)]">{item.name}</span>
              <span className="text-sm text-[var(--color-text-secondary)]">
                {item.findings === 0 ? "No findings" : `${item.findings} ${item.findings === 1 ? "finding" : "findings"}`}
                {index === 0 && <span style={{ color: HIT }}>, start here</span>}
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-[var(--color-border)]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(item.findings / EVIDENCE[0].findings) * 100}%`,
                  background: index === 0 ? HIT : "var(--color-accent)",
                }}
              />
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 border-t border-[var(--color-border)] pt-5 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
        Found a new indicator in the first image? Add it as an IOC or rule and scan the other four again.
      </p>
    </Panel>
  )
}

/* ── Cloud: launcher out, results back ── */
const HITS = new Set([17, 44, 51])

function CloudDiagram() {
  return (
    <Panel title="The scan runs on the endpoints, the console collects the results">
      <div className="rounded-2xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] px-5 py-4 text-center">
        <p className="font-display text-2xl text-[var(--color-text-primary)]">THOR Cloud</p>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Campaigns, launcher, reports, API</p>
      </div>
      <div className="flex justify-around py-3">
        <Arrow label="Launcher" />
        <Arrow label="Results" up />
      </div>
      <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] p-4">
        <div className="grid grid-cols-12 gap-1.5" aria-hidden>
          {Array.from({ length: 60 }, (_, i) => (
            <span
              key={i}
              className="aspect-[4/3] rounded-[4px]"
              style={{ background: HITS.has(i) ? HIT : "rgba(142,232,208,0.22)" }}
            />
          ))}
        </div>
        <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
          Your endpoints. <span style={{ color: HIT }}>Three need a closer look.</span>
        </p>
      </div>
    </Panel>
  )
}

/* ── Management Center + Analysis Cockpit: control, act, analyse, all inside the network ── */
const ACTIONS = ["Start a THOR scan", "Open a remote console", "Browse the file system", "Collect files or memory", "Isolate the host", "Run a playbook"]

function ManagementDiagram() {
  return (
    <figure className="rounded-3xl border border-dashed border-[var(--color-accent)]/45 bg-[var(--color-panel)]/50 p-5 sm:p-7">
      <figcaption className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="text-lg text-[var(--color-accent)]">Your network</span>
        <span className="text-sm text-[var(--color-text-secondary)]">No connection to Nextron needed</span>
      </figcaption>
      <div className="rounded-2xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] px-5 py-4">
        <p className="font-display text-2xl text-[var(--color-text-primary)]">Management Center</p>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Tells the agents what to do</p>
      </div>
      <div className="flex justify-center py-3">
        <Arrow label="Tasks" />
      </div>
      <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-background-deep)]/60 p-4 sm:p-5">
        <p className="text-sm text-[var(--color-text-secondary)]">Agent on every endpoint</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {ACTIONS.map((action) => (
            <li
              key={action}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] px-3.5 py-2 text-[15px] text-[var(--color-text-primary)]"
            >
              {action}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex justify-center py-3">
        <Arrow label="Findings" />
      </div>
      <div className="rounded-2xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] px-5 py-4">
        <p className="font-display text-2xl text-[var(--color-text-primary)]">Analysis Cockpit</p>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Baselines, cases and reports for all scans</p>
      </div>
    </figure>
  )
}

/* ── Thunderstorm: everything inside one network boundary ── */
const SOURCES = [
  { name: "Citrix NetScaler", how: "collector" },
  { name: "VMware ESXi", how: "collector" },
  { name: "F5 BIG-IP", how: "collector" },
  { name: "AIX, Solaris, old Windows", how: "collector" },
  { name: "Cisco ASA", how: "exported files" },
  { name: "Ivanti Connect Secure", how: "exported files" },
]

function Flow({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 lg:flex-col lg:gap-2">
      <span className="text-center text-sm leading-snug text-[var(--color-text-secondary)]">{label}</span>
      <svg viewBox="0 0 12 36" className="h-9 w-3 text-[var(--color-accent)] lg:hidden" aria-hidden>
        <path d="M6 0v33M1.5 28.5 6 34l4.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <svg viewBox="0 0 72 12" className="hidden h-3 w-[72px] text-[var(--color-accent)] lg:block" aria-hidden>
        <path d="M0 6h69M64.5 1.5 70 6l-5.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </div>
  )
}

function ThunderstormDiagram() {
  return (
    <figure className="rounded-3xl border border-dashed border-[var(--color-accent)]/45 bg-[var(--color-panel)]/50 p-5 sm:p-8">
      <figcaption className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="text-lg text-[var(--color-accent)]">Your network</span>
        <span className="text-sm text-[var(--color-text-secondary)]">All of this runs on your side</span>
      </figcaption>
      <div className="grid gap-5 lg:grid-cols-[1.25fr_auto_1.1fr_auto_0.8fr] lg:items-center">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {SOURCES.map((source) => (
            <li
              key={source.name}
              className="flex items-baseline justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/70 px-4 py-2.5"
            >
              <span className="text-[15px] text-[var(--color-text-primary)]">{source.name}</span>
              <span className="shrink-0 text-sm text-[var(--color-text-muted)]">{source.how}</span>
            </li>
          ))}
        </ul>
        <Flow label="Files" />
        <div className="rounded-2xl border border-[var(--color-accent)]/45 bg-[var(--color-accent-soft)] p-6 shadow-[0_0_70px_-20px_var(--color-accent-glow)]">
          <p className="font-display text-3xl leading-none text-[var(--color-text-primary)]">THOR Thunderstorm</p>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            THOR as a web service on your server. Scans each file with the Nextron rules and yours.
          </p>
        </div>
        <Flow label="Findings" />
        <ul className="grid gap-2">
          {["Your SIEM", "Log file", "JSON response"].map((target) => (
            <li
              key={target}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/70 px-4 py-2.5 text-[15px] text-[var(--color-text-primary)]"
            >
              {target}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}

/* ── Aurora: many events in, few matches out ── */
const MATCHES = new Set([31, 83, 122])

function AuroraDiagram() {
  return (
    <Panel title="Only the matches leave the endpoint (schematic)">
      <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] p-4 sm:p-5">
        <p className="text-sm text-[var(--color-text-secondary)]">Windows events on the host</p>
        <div className="mt-4 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[5px]" aria-hidden>
          {Array.from({ length: 144 }, (_, i) => (
            <span
              key={i}
              className="aspect-square rounded-[2px]"
              style={{ background: MATCHES.has(i) ? HIT : "rgba(142,232,208,0.2)" }}
            />
          ))}
        </div>
        <div className="mt-5 rounded-xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] px-5 py-3.5">
          <p className="font-display text-2xl text-[var(--color-text-primary)]">Aurora</p>
          <p className="text-sm text-[var(--color-text-secondary)]">Matches Sigma rules and IOCs</p>
        </div>
      </div>
      <div className="flex justify-center py-3">
        <Arrow label="3 matches with rule context" />
      </div>
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background-deep)]/70 px-5 py-3.5 text-center text-[15px] text-[var(--color-text-primary)]">
        Your SIEM
      </div>
    </Panel>
  )
}

/* ── Valhalla: a readable rule. Public example from signature-base, Detection Rule License 1.1 ── */
function ValhallaDiagram() {
  const key = "text-[#8fc9e6]"
  const text = "text-[#c9e7a1]"
  const word = "text-[#f0a8a0]"
  return (
    <Panel title="Rules you can read. This one is from our public signature-base">
      <pre className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-[#0b0e0e] p-4 font-mono text-[12.5px] leading-[1.75] text-[var(--color-text-secondary)] sm:p-5">
        <code>
          <span className={word}>rule</span> <span className="text-[var(--color-accent)]">Crackmapexec_EXE</span> {"{\n"}
          {"  "}
          <span className={word}>meta</span>:{"\n"}
          {"    "}
          <span className={key}>description</span> = <span className={text}>&quot;Detects CrackMapExec hack tool&quot;</span>
          {"\n    "}
          <span className={key}>author</span> = <span className={text}>&quot;Florian Roth (Nextron Systems)&quot;</span>
          {"\n    "}
          <span className={key}>score</span> = <span style={{ color: HIT }}>85</span>
          {"\n  "}
          <span className={word}>strings</span>:{"\n    "}
          <span className={key}>$s1</span> = <span className={text}>&quot;core.scripts.secretsdump(&quot;</span>
          {"\n    "}
          <span className={key}>$s2</span> = <span className={text}>&quot;core.scripts.samrdump(&quot;</span>
          {"\n    "}
          <span className={key}>$s3</span> = <span className={text}>&quot;core.uacdump(&quot;</span>
          {"\n  "}
          <span className={word}>condition</span>:{"\n    "}
          uint16(0) == 0x5a4d <span className={word}>and</span>
          {"\n    "}
          filesize &lt; 10000KB <span className={word}>and</span>
          {"\n    "}2 <span className={word}>of them</span>
          {"\n}"}
        </code>
      </pre>
      <p className="mt-5 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
        It looks for strings inside the tool, not for one file hash. A new build with another hash can still match.
      </p>
      <p className="mt-3 text-sm text-[var(--color-text-muted)]">
        Shortened.{" "}
        <a
          href="https://github.com/Neo23x0/signature-base/blob/master/yara/thor-hacktools.yar"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[var(--color-border-strong)] underline-offset-4 transition-colors hover:text-[var(--color-highlight)]"
        >
          Full rule on GitHub
        </a>
        , Detection Rule License 1.1
      </p>
    </Panel>
  )
}

export const DIAGRAMS: Record<string, () => ReactNode> = {
  thor: ThorDiagram,
  "thor-forensic-lab": LabDiagram,
  "thor-cloud": CloudDiagram,
  "management-center": ManagementDiagram,
  "thor-thunderstorm": ThunderstormDiagram,
  aurora: AuroraDiagram,
  valhalla: ValhallaDiagram,
}
