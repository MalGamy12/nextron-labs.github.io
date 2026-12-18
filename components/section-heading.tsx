import type { ReactNode } from "react"

type SectionHeadingProps = {
  /** Short label above the title, set as an eyebrow */
  eyebrow: ReactNode
  title: ReactNode
  /** Shown on the right on wide screens and below the title on phones: a short text, a link or a count */
  aside?: ReactNode
  /** `section` for a page section (heading-2), `group` for a group inside one (heading-3, with a rule below) */
  size?: "section" | "group"
  id?: string
  className?: string
}

/** The label and title that open a section, the same on every page. */
export function SectionHeading({ eyebrow, title, aside, size = "section", id, className = "" }: SectionHeadingProps) {
  const group = size === "group"
  return (
    <div
      className={`flex flex-col justify-between gap-x-6 md:flex-row md:items-end ${
        group ? "mb-8 gap-y-3 border-b border-line pb-4" : "gap-y-6"
      } ${className}`}
    >
      <div>
        <p className="eyebrow text-highlight">{eyebrow}</p>
        <h2 id={id} className={group ? "mt-2 heading-3" : "mt-4 heading-2"}>
          {title}
        </h2>
      </div>
      {aside}
    </div>
  )
}
