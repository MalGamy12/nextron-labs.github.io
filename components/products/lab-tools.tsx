import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { ProjectMedia } from "@/components/projects/project-media"
import { getProject } from "@/lib/projects"
import { COMPANY_URL } from "@/lib/site"

/** The two open-source tools that go with THOR 11, shown in the Forensic Lab section. */
const TOOLS = [
  {
    id: "thor-ui",
    step: "Run the scans",
    text: "A desktop app to set up and watch THOR 11 scans. You see findings and their reasons as they arrive, scan several images at once on one CPU budget, and skip a file that gets stuck without cancelling the scan.",
  },
  {
    id: "thor-lens",
    step: "Investigate what they recorded",
    text: "Turns Audit Trails into a searchable timeline on your own workstation. You can follow a finding to the process, user or file behind it, or let an AI agent query the evidence through the built-in MCP server.",
  },
]

export function LabTools() {
  return (
    <div>
      <div className="grid gap-x-16 gap-y-5 lg:grid-cols-2">
        <h3 className="font-display text-3xl leading-tight text-[var(--color-text-primary)] sm:text-4xl">
          New with THOR 11: two open-source tools for the lab
        </h3>
        <div className="max-w-xl">
          <p className="leading-relaxed text-[var(--color-text-secondary)]">
            THOR 11 is available as a Tech Preview. It can write an Audit Trail, which keeps every object THOR processed
            and not only the findings. When a finding raises a question, the answer is often already in that file.
          </p>
          <a
            href={`${COMPANY_URL}/2026/12/14/thor-v11-reengineering-a-threat-hunting-scanner/`}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-4 inline-flex items-center gap-2 text-[15px] text-[var(--color-highlight)]"
          >
            What&apos;s new in THOR 11
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {TOOLS.map((tool) => {
          const project = getProject(tool.id)
          if (!project) throw new Error(`components/products/lab-tools.tsx: unknown project "${tool.id}"`)
          return (
            <li key={tool.id}>
              <Link
                href={`/projects/${tool.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--color-border-strong)] bg-[var(--color-panel)]/70 transition-colors duration-500 hover:border-[var(--color-highlight)]/50"
              >
                <div className="relative aspect-video overflow-hidden border-b border-[var(--color-border)]">
                  <ProjectMedia project={project} sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw" />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="text-[15px] text-[var(--color-accent)]">{tool.step}</p>
                  <p className="mt-1.5 flex items-center justify-between gap-4 font-display text-3xl text-[var(--color-text-primary)]">
                    {project.name}
                    <ArrowRight className="h-5 w-5 shrink-0 text-[var(--color-text-muted)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--color-highlight)]" />
                  </p>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{tool.text}</p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
