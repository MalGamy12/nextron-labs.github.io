import Link from "next/link"

/*
 * The steps between an alert and going back online, and who does the work in each.
 * The scanners belong to the steps after detection: scoping, checking the clean-up, checking the backup.
 */
const PHASES = [
  {
    name: "Detect",
    who: "Your EDR or SIEM",
    text: "An alert shows that somebody got in.",
  },
  {
    name: "Scope",
    who: "THOR",
    href: "/products#thor",
    text: "Scan the systems around the alert. You learn which ones the attacker touched and what is left on them.",
  },
  {
    name: "Clean up",
    who: "Your team",
    text: "Remove what was found. Reset or rebuild what you can no longer trust.",
  },
  {
    name: "Verify",
    who: "THOR",
    href: "/products#thor",
    text: "Scan again. One web shell, config backdoor, scheduled task or obfuscated script is enough for an attacker to come back.",
  },
  {
    name: "Restore",
    who: "THOR Forensic Lab",
    href: "/products#thor-forensic-lab",
    text: "Scan the backup before it goes back into production. Your antivirus finds the malware in it. THOR finds the rest.",
  },
]

const LINE =
  "absolute bottom-0 left-[5px] top-0 w-px lg:bottom-auto lg:left-0 lg:right-0 lg:top-[5px] lg:h-px lg:w-auto"
const NODE = "absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full lg:top-0"

export function ResponsePhases() {
  return (
    <figure>
      <ol className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 px-5 py-7 sm:px-8 sm:py-9 lg:grid lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
        {PHASES.map((phase) => {
          const nextron = Boolean(phase.href)
          return (
            <li key={phase.name} className="relative pb-8 pl-9 lg:pb-0 lg:pl-0 lg:pr-7 lg:pt-9">
              <span aria-hidden className={`${LINE} bg-[var(--color-border-strong)]`} />
              <span
                aria-hidden
                className={`${NODE} ${nextron ? "bg-[var(--color-accent)] shadow-[0_0_18px_2px_var(--color-accent-glow)]" : "bg-[var(--color-text-muted)]"}`}
              />
              {phase.href ? (
                <Link
                  href={phase.href}
                  className="text-sm text-[var(--color-accent)] underline decoration-[var(--color-accent)]/30 underline-offset-4 transition-colors hover:text-[var(--color-highlight)]"
                >
                  {phase.who}
                </Link>
              ) : (
                <p className="text-sm text-[var(--color-text-muted)]">{phase.who}</p>
              )}
              <h3
                className={`mt-1.5 font-serif text-3xl leading-tight ${nextron ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-secondary)]"}`}
              >
                {phase.name}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{phase.text}</p>
            </li>
          )
        })}
        <li className="relative pl-9 lg:pl-0 lg:pt-9">
          <span aria-hidden className={`${NODE} border-2 border-[var(--color-text-primary)] bg-[var(--color-background-deep)]`} />
          <p className="text-sm text-[var(--color-text-muted)] lg:sr-only">Done</p>
          <p className="font-serif text-3xl leading-tight text-[var(--color-text-primary)] lg:mt-[1.625rem] lg:whitespace-nowrap">
            Back online
          </p>
        </li>
      </ol>
      <figcaption className="mt-4 text-sm leading-relaxed text-[var(--color-text-muted)]">
        A simplified example of an incident. For many systems, THOR Cloud or Management Center run the same scans from
        one place.
      </figcaption>
    </figure>
  )
}
