import type { Metadata } from "next"
import { PageBackdrop } from "@/components/page-backdrop"
import { ProjectExplorer } from "@/components/projects/project-explorer"
import { getCategories, getProjects, getProjectStats, summarize } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Projects",
  description: "Open-source tools, detection content and integrations from the Nextron Research team.",
}

export default function ProjectsPage() {
  const projects = getProjects().map(summarize)
  const categories = getCategories().map(({ name, count }) => ({ name, count }))
  const stats = getProjectStats()

  return (
    <div className="relative isolate">
      <PageBackdrop position="50% 20%" />
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-36 sm:px-6">
        <header className="mb-14 max-w-3xl">
          <p className="rise eyebrow text-highlight">
            Projects · {stats.count} repositories
          </p>
          <h1
            className="rise mt-5 heading-1"
            style={{ "--delay": "80ms" } as React.CSSProperties}
          >
            Tools from <span className="text-sheen font-code">the lab</span>
          </h1>
          <p
            className="rise mt-6 max-w-2xl lead text-fg-soft"
            style={{ "--delay": "160ms" } as React.CSSProperties}
          >
            Scanners, rule generators, collectors and integrations — built while working on THOR,
            Aurora and Thunderstorm, and shared so others can use them too.
          </p>
        </header>
        <ProjectExplorer projects={projects} categories={categories} />
      </div>
    </div>
  )
}
