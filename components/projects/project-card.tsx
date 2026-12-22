"use client"

import Link from "next/link"
import { ArrowUpRight, Github, Star } from "lucide-react"
import type { ProjectSummary } from "@/lib/projects"
import { formatMonth, formatStars, languageColor } from "@/lib/format"
import { Spotlight } from "@/components/fx/spotlight"
import { ProjectMedia } from "./project-media"

interface ProjectCardProps {
  project: ProjectSummary
  variant?: "default" | "hero" | "wide"
  priority?: boolean
}

function Meta({ project }: { project: ProjectSummary }) {
  const updated = formatMonth(project.updatedAt)
  return (
    <div className="flex items-center gap-3 meta text-fg-muted">
      {project.language && (
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: languageColor(project.language), boxShadow: `0 0 8px ${languageColor(project.language)}` }}
          />
          {project.language}
        </span>
      )}
      {updated && <span>{updated}</span>}
    </div>
  )
}

function Badges({ project }: { project: ProjectSummary }) {
  const stars = formatStars(project.stars)
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-[2] flex items-start justify-between gap-2">
      <span className="rounded-full border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-micro font-medium uppercase tracking-[0.08em] text-fg">
        {project.category}
      </span>
      {stars && project.stars! > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-micro text-fg">
          <Star className="h-3 w-3 fill-brand text-brand" />
          {stars}
        </span>
      )}
    </div>
  )
}

function GithubButton({ project }: { project: ProjectSummary }) {
  if (!project.github) return null
  return (
    <a
      href={project.github}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${project.name} on GitHub`}
      className="relative z-[4] flex h-8 w-8 items-center justify-center rounded-full border border-line text-fg-muted transition-all duration-300 hover:border-highlight/50 hover:text-highlight"
    >
      <Github className="h-3.5 w-3.5" />
    </a>
  )
}

export function ProjectCard({ project, variant = "default", priority = false }: ProjectCardProps) {
  if (variant === "hero") {
    return (
      <Spotlight className="group h-full min-h-[420px] overflow-hidden rounded-3xl border border-line bg-panel transition-all duration-500 hover:border-line-strong hover:shadow-[0_30px_80px_-30px_rgba(142,232,208,0.25)]">
        <Link href={`/projects/${project.id}`} className="absolute inset-0 z-[3]" aria-label={`Learn more about ${project.name}`} />
        <div className="absolute inset-0">
          <ProjectMedia project={project} sizes="(min-width: 1024px) 66vw, 100vw" priority={priority} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080a0a] from-20% via-[#080a0a]/85 via-50% to-[#080a0a]/10" />
        </div>
        <Badges project={project} />
        <div className="relative z-[2] flex h-full flex-col justify-end gap-4 p-6 sm:p-8">
          <span className="eyebrow text-brand">
            Featured
          </span>
          <h3 className="heading-2">
            {project.name}
          </h3>
          <p className="max-w-xl text-body leading-relaxed text-fg-soft">{project.description}</p>
          <div className="flex items-center justify-between gap-4 pt-2">
            <Meta project={project} />
            <div className="flex items-center gap-2">
              <GithubButton project={project} />
              <span className="btn btn-primary btn-sm group-hover:translate-x-0.5">
                Details
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Spotlight>
    )
  }

  // `wide` puts the image beside the text on large screens; below that it is the default card.
  const wide = variant === "wide"

  return (
    <Spotlight
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel/80 transition-all duration-500 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_24px_60px_-30px_rgba(142,232,208,0.3)] ${
        wide ? "lg:flex-row" : ""
      }`}
    >
      <Link href={`/projects/${project.id}`} className="absolute inset-0 z-[3]" aria-label={`Learn more about ${project.name}`} />
      <div
        className={`relative aspect-[16/10] overflow-hidden border-b border-line ${
          wide ? "lg:aspect-auto lg:w-[56%] lg:shrink-0 lg:border-b-0 lg:border-r" : ""
        }`}
      >
        <ProjectMedia project={project} priority={priority} />
        <div className="absolute inset-0 bg-gradient-to-t from-panel/70 via-transparent to-transparent" />
        <Badges project={project} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="title text-fg transition-colors group-hover:text-highlight">
            {project.name}
          </h3>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-highlight" />
        </div>
        <p className={`line-clamp-6 text-sm leading-relaxed text-fg-soft ${wide ? "lg:line-clamp-none" : ""}`}>
          {project.description || "Open-source project from the Nextron Research team."}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <Meta project={project} />
          <GithubButton project={project} />
        </div>
      </div>
    </Spotlight>
  )
}
