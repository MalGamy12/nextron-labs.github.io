/** Which part of an intrusion each layer of a security stack can look at. Positions are percentages of the time axis. */
const BREAK_IN = 14
const EDR_ROLLOUT = 44
const LOG_START = 64
const TODAY = 97

const ROWS = [
  { name: "Antivirus", text: "Checks files as they arrive" },
  { name: "EDR", text: "Records activity from the day the agent is installed" },
  { name: "SIEM", text: "Keeps the logs you send it, for as long as you store them" },
  { name: "Nextron", text: "Reads the traces that are still there", highlight: true },
]

function Track({ name }: { name: string }) {
  if (name === "Antivirus") {
    return (
      <>
        {[6, 23, 33, 52, 60, 76, 88].map((x) => (
          <span key={x} className="absolute h-4 w-1 rounded-full bg-[#6a6e69]" style={{ left: `${x}%` }} />
        ))}
      </>
    )
  }
  if (name === "Nextron") {
    return (
      <>
        <span
          className="absolute h-4 rounded-full bg-gradient-to-l from-[var(--color-accent)] to-[var(--color-accent)]/25 shadow-[0_0_30px_-4px_var(--color-accent-glow)]"
          style={{ left: "2%", width: `${TODAY - 2}%` }}
        />
        <span
          className="absolute h-6 w-6 -translate-x-1/2 rounded-full border-4 border-[var(--color-background-deep)] bg-[var(--color-accent)]"
          style={{ left: `${TODAY}%` }}
        />
      </>
    )
  }
  const start = name === "EDR" ? EDR_ROLLOUT : LOG_START
  return <span className="absolute h-4 rounded-full bg-[#6a6e69]" style={{ left: `${start}%`, width: `${TODAY - start}%` }} />
}

export function CoverageTimeline() {
  return (
    <figure>
      <div className="relative rounded-3xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 px-5 pb-6 pt-7 sm:px-8">
        <div className="relative space-y-6 sm:space-y-0">
          {/* Axis labels */}
          <div className="grid sm:grid-cols-[230px_1fr] sm:gap-8">
            <span className="hidden sm:block" />
            <div className="relative h-6 text-xs text-[var(--color-text-secondary)]">
              <span className="absolute -translate-x-1/2 whitespace-nowrap text-[var(--color-highlight)]" style={{ left: `${BREAK_IN}%` }}>
                Break-in
              </span>
              <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${EDR_ROLLOUT}%` }}>
                EDR installed
              </span>
              <span className="absolute right-0 whitespace-nowrap">Today</span>
            </div>
          </div>
          {ROWS.map((row) => (
            <div key={row.name} className="grid gap-2 sm:grid-cols-[230px_1fr] sm:items-center sm:gap-8">
              <div className="sm:py-4">
                <p className={`font-medium ${row.highlight ? "text-[var(--color-accent)]" : "text-[var(--color-text-primary)]"}`}>
                  {row.name}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-[var(--color-text-secondary)]">{row.text}</p>
              </div>
              <div className="relative flex h-8 items-center sm:h-full">
                <span className="absolute inset-x-0 h-px bg-[var(--color-border)]" />
                <span
                  className="absolute inset-y-0 w-px bg-[var(--color-highlight)]/60"
                  style={{ left: `${BREAK_IN}%` }}
                />
                <span
                  className="absolute inset-y-0 w-px bg-[var(--color-border-strong)]"
                  style={{ left: `${EDR_ROLLOUT}%` }}
                />
                <Track name={row.name} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="mt-4 text-sm leading-relaxed text-[var(--color-text-muted)]">
        A simplified example: the break-in happened before the EDR was installed and before the oldest log you still have.
        How far back a scan can see depends on the traces that are left.
      </figcaption>
    </figure>
  )
}
