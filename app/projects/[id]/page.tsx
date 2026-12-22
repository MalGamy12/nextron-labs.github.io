import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import Markdown from "react-markdown"
import { ArrowLeft, ArrowUpRight, BookOpen, Calendar, Code2, Github, Scale, Star } from "lucide-react"
import { PageBackdrop } from "@/components/page-backdrop"
import { SectionHeading } from "@/components/section-heading"
import { ProjectCard } from "@/components/projects/project-card"
import { ProjectCover } from "@/components/projects/project-cover"
import { ProjectGallery } from "@/components/projects/project-gallery"
import { ProjectVideos } from "@/components/projects/project-videos"
import { Reveal } from "@/components/fx/reveal"
import { getProject, getProjects, getRelatedProjects, summarize } from "@/lib/projects"
import { formatMonth, formatStars, languageColor } from "@/lib/format"

export function generateStaticParams() {
  return getProjects().map((project) => ({ id: project.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const project = getProject(id)
  if (!project) return {}
  return {
    title: project.name,
    description: project.description,
    openGraph: project.media ? { images: [project.media.src] } : undefined,
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const project = getProject(id)
  if (!project) notFound()

  const related = getRelatedProjects(project, 3).map(summarize)
  const repoPath = project.github?.replace(/^https?:\/\/github\.com\//, "")

  const facts = [
    project.language && {
      icon: Code2,
      label: "Language",
      value: (
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: languageColor(project.language) }} />
          {project.language}
        </span>
      ),
    },
    project.stars !== undefined && { icon: Star, label: "Stars", value: formatStars(project.stars) },
    project.updatedAt && { icon: Calendar, label: "Last push", value: formatMonth(project.updatedAt) },
    project.license && { icon: Scale, label: "License", value: project.license },
  ].filter(Boolean) as { icon: typeof Star; label: string; value: React.ReactNode }[]

  const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

  return (
    <div className="relative isolate">
      <PageBackdrop position="50% 10%" />

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-32 sm:px-6">
        <Link
          href="/projects"
          className="rise group inline-flex items-center gap-2 rounded-full border border-line bg-black/40 px-3.5 py-1.5 text-sm text-fg-soft transition-colors hover:border-highlight/40 hover:text-highlight"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>

        {/* Header */}
        <header className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <div>
            <p className="rise eyebrow text-highlight" style={delay(60)}>
              {project.category}
              {project.org && <span className="text-fg-muted"> · {project.org}</span>}
            </p>
            <h1
              className="rise mt-4 break-words heading-1"
              style={delay(120)}
            >
              {project.name}
            </h1>
            <p className="rise mt-6 max-w-2xl lead text-fg-soft" style={delay(180)}>
              {project.description}
            </p>
          </div>

          <div className="rise flex flex-wrap gap-3 lg:justify-end" style={delay(240)}>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group btn btn-primary"
              >
                <Github className="h-4 w-4" />
                View on GitHub
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
            {project.docs && project.docs !== project.github && (
              <a
                href={project.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
              >
                <BookOpen className="h-4 w-4" />
                {project.docsLabel ?? "Documentation"}
              </a>
            )}
          </div>
        </header>

        {/* Media in a window frame */}
        <Reveal className="mt-14">
          <div className="relative">
            <div className="absolute -inset-y-8 inset-x-0 -z-10 rounded-[3rem] sm:-inset-x-10 bg-[radial-gradient(ellipse_at_center,rgba(142,232,208,0.16),transparent_65%)] blur-2xl" />
            <div className="overflow-hidden rounded-2xl border border-line-strong bg-[#080a0a] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
              <div className="flex items-center gap-3 border-b border-line bg-white/[0.02] px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                </div>
                <span className="truncate meta text-fg-muted">
                  github.com/{repoPath ?? project.id}
                </span>
              </div>
              <MediaBlock project={project} />
            </div>
          </div>
        </Reveal>

        {project.videos.length > 0 && (
          <section id="videos" className="mt-16 scroll-mt-28" aria-labelledby="videos-heading">
            <Reveal>
              <h2 id="videos-heading" className="mb-6 eyebrow text-fg-muted">
                {project.videos.length > 1 ? "Videos" : "Video"}
              </h2>
              <ProjectVideos videos={project.videos} />
            </Reveal>
          </section>
        )}

        {project.gallery.length > 0 && (
          <section className="mt-16" aria-labelledby="screenshots-heading">
            <Reveal>
              <h2
                id="screenshots-heading"
                className="mb-6 eyebrow text-fg-muted"
              >
                Screenshots
              </h2>
              <ProjectGallery images={project.gallery} name={project.name} />
            </Reveal>
          </section>
        )}

        {/* Body */}
        <div className="mt-20 grid gap-14 lg:grid-cols-[1fr_300px]">
          <Reveal>
            <h2 className="eyebrow text-fg-muted">About</h2>
            <div className="prose-lab mt-5">
              {project.about ? (
                <Markdown
                  disallowedElements={["img", "h1", "h2", "table"]}
                  unwrapDisallowed
                  components={{
                    a: ({ href, children }) => (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {children}
                      </a>
                    ),
                  }}
                >
                  {project.about}
                </Markdown>
              ) : (
                <p>{project.description}</p>
              )}
            </div>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-8 inline-flex items-center gap-2 text-sm text-highlight"
              >
                Read the full README on GitHub
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </Reveal>

          <Reveal delay={120}>
            <aside className="space-y-8 lg:sticky lg:top-28">
              {facts.length > 0 && (
                <dl className="divide-y divide-line rounded-2xl border border-line bg-panel/80">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex items-center justify-between gap-4 px-5 py-4">
                      <dt className="flex items-center gap-2.5 text-sm text-fg-muted">
                        <fact.icon className="h-4 w-4" />
                        {fact.label}
                      </dt>
                      <dd className="font-mono text-sm text-fg">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {project.tags.length > 0 && (
                <div>
                  <h2 className="eyebrow text-fg-muted">Topics</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/projects?q=${encodeURIComponent(tag)}`}
                        className="chip hover:border-highlight/40 hover:text-highlight"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </Reveal>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-28">
            <Reveal>
              <SectionHeading
                size="group"
                eyebrow="Keep exploring"
                title="Related projects"
                aside={
                  <Link href="/projects" className="text-sm text-fg-soft transition-colors hover:text-highlight">
                    View all
                  </Link>
                }
              />
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, index) => (
                <Reveal key={p.id} delay={index * 90} className="h-full">
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function MediaBlock({ project }: { project: NonNullable<ReturnType<typeof getProject>> }) {
  const { media } = project
  if (media && media.fit === "cover" && media.width && media.height) {
    return (
      <Image
        src={media.src}
        alt={`${project.name} screenshot`}
        width={media.width}
        height={media.height}
        sizes="(min-width: 1152px) 1100px, 100vw"
        priority
        className="h-auto max-h-[78vh] w-full object-contain"
      />
    )
  }
  return (
    <div className={`relative ${media ? "aspect-[16/8]" : "aspect-[16/7] sm:aspect-[16/5]"}`}>
      <ProjectCover id={project.id} name={project.name} showMonogram={!media} />
      {media && (
        <div className="absolute inset-[12%]">
          <Image src={media.src} alt={`${project.name} artwork`} fill sizes="80vw" className="object-contain" priority />
        </div>
      )}
    </div>
  )
}
