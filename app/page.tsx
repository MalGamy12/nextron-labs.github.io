import type { CSSProperties } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowDown, ArrowRight, ArrowUpRight, FlaskConical, GitBranch, Wrench } from "lucide-react"
import { Embers } from "@/components/fx/embers"
import { Parallax } from "@/components/fx/parallax"
import { Reveal } from "@/components/fx/reveal"
import { Spotlight } from "@/components/fx/spotlight"
import { ProductIndex } from "@/components/products/product-index"
import { ProjectCard } from "@/components/projects/project-card"
import { SectionHeading } from "@/components/section-heading"
import { getCategories, getFeaturedProjects, getProjectStats, summarize } from "@/lib/projects"
import { GITHUB_ORGS, HERO_ART, HOME_HERO_ART } from "@/lib/site"

const KEYWORDS = [
  "YARA",
  "Sigma",
  "IOCs",
  "THOR",
  "Thunderstorm",
  "Aurora",
  "Forensic timelines",
  "Velociraptor",
  "Timesketch",
  "Rust",
  "Go",
  "Python",
  "LLM triage",
  "Incident response",
]

const PRINCIPLES = [
  {
    icon: Wrench,
    title: "Built from practice",
    text: "Most of these tools started as a fix for a problem we hit ourselves while deploying, operating or analysing our products.",
  },
  {
    icon: FlaskConical,
    title: "Published early",
    text: "Speed and practicality over polish. Some projects are rough around the edges, and that is on purpose.",
  },
  {
    icon: GitBranch,
    title: "Open by default",
    text: "Most of it is open source. Feedback, issues and pull requests make the tools better for everyone.",
  },
]

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

export default function HomePage() {
  const featured = getFeaturedProjects().slice(0, 3).map(summarize)
  const categories = getCategories().filter((c) => c.name !== "Tools")
  const stats = getProjectStats()

  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
        <div className="absolute inset-0 -z-20">
          {/* Artwork sits on the right on large screens and melts into the background at its edges */}
          <div className="absolute inset-y-0 right-0 w-full overflow-hidden lg:w-[72%]">
            <Parallax strength={14} className="absolute -inset-[4%]">
              <div className="absolute inset-0 animate-kenburns">
                <Image
                  src={HOME_HERO_ART}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 80vw, 120vw"
                  className="object-cover object-[24%_22%] lg:object-[50%_22%]"
                />
              </div>
            </Parallax>
            {/* Edge fades in the page colour; same result as a mask on this solid background, without an
                animated layer under a mask (which flickers in Safari) */}
            <div className="absolute inset-y-0 left-0 hidden w-[38%] bg-gradient-to-r from-base to-transparent lg:block" />
            <div className="absolute inset-y-0 right-0 hidden w-[12%] bg-gradient-to-l from-base to-transparent lg:block" />
            <div className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-base to-transparent lg:h-[30%]" />
          </div>
          {/* Readability fades */}
          <div className="absolute inset-0 bg-gradient-to-r from-base via-base/60 to-transparent lg:via-transparent lg:from-base/90" />
          <div className="absolute inset-0 bg-base/25 lg:hidden" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-base to-transparent" />
        </div>
        <Embers className="-z-10" />

        <div className="mx-auto w-full max-w-[75rem] px-6 pb-24 pt-36">
          <div className="max-w-2xl">
            <p className="rise inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-black/50 px-3.5 py-1.5 eyebrow text-fg-soft">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
              </span>
              Nextron Research Team
            </p>

            {/* The negative margins take out the space the font leaves before N and L, so both letters
                start on the same line as the text below and the logo above */}
            <h1
              className="rise -ml-[0.08em] mt-8 heading-hero"
              style={delay(120)}
            >
              Nextron
              <br />
              <span className="text-sheen -ml-[0.016em] font-code">Labs</span>
              <span className="terminal-cursor" aria-hidden="true" />
            </h1>

            <p
              className="rise mt-8 max-w-lg lead text-fg-soft"
              style={delay(260)}
            >
              The workshop of the research team behind THOR, Aurora and Thunderstorm. Open-source tools, detection
              content and experiments — shared early, built for defenders.
            </p>

            <div className="rise mt-10 flex flex-wrap items-center gap-3" style={delay(400)}>
              <Link
                href="/projects"
                className="group btn btn-primary"
              >
                Explore {stats.count} projects
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={GITHUB_ORGS[1].href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
              >
                GitHub
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <dl
            className="rise mt-20 grid max-w-xl grid-cols-3 gap-6 border-t border-line-strong pt-6"
            style={delay(560)}
          >
            {[
              { label: "Repositories", value: stats.count },
              { label: "GitHub stars", value: stats.stars >= 1000 ? `${(stats.stars / 1000).toFixed(1)}k` : stats.stars },
              { label: "Languages", value: stats.languages },
            ].map((item) => (
              <div key={item.label}>
                <dt className="eyebrow text-fg-muted max-sm:text-micro">
                  {item.label}
                </dt>
                <dd className="mt-1 font-display text-4xl text-fg">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <a
          href="#about"
          aria-label="Scroll to about"
          className="rise absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-fg-muted transition-colors hover:text-highlight md:flex"
          style={delay(900)}
        >
          <span className="eyebrow">Scroll</span>
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </a>
      </section>

      {/* ───────────── Marquee ───────────── */}
      <div className="relative overflow-hidden border-y border-line bg-base-soft/60 py-5 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-mono text-sm uppercase tracking-[0.08em] text-fg-muted">
          {[...KEYWORDS, ...KEYWORDS].map((word, i) => (
            <span key={i} className="flex items-center gap-10">
              {word}
              <span className="h-1 w-1 rounded-full bg-accent/60" />
            </span>
          ))}
        </div>
      </div>

      {/* ───────────── About ───────────── */}
      <section id="about" className="relative scroll-mt-24 overflow-hidden px-6 py-32">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <Reveal>
              <SectionHeading
                eyebrow="About"
                title={
                  <>
                    A workshop,
                    <br />
                    <span className="font-code text-fg-soft">not a showroom.</span>
                  </>
                }
              />
            </Reveal>
            <Reveal delay={120}>
              <div className="mt-8 max-w-xl space-y-5 text-body-lg leading-relaxed text-fg-soft">
                <p>
                  <span className="text-fg">Nextron Labs</span> is the workspace of the
                  Nextron Research team. It is where we share the tools, scripts, helpers, prototypes and ideas that
                  grow out of our day-to-day work with Nextron products.
                </p>
                <p>
                  You&apos;ll find things that help with deploying our tools, processing and visualising their output,
                  handling logs, or supporting forensic and incident response workflows — sometimes a standalone tool,
                  sometimes a script that solves one very specific problem.
                </p>
                <p className="text-body text-fg-muted">
                  These are not commercial products and they don&apos;t go through the release and QA process of our{" "}
                  <Link
                    href="/products"
                    className="text-fg-soft underline decoration-line-strong underline-offset-4 transition-colors hover:text-highlight"
                  >
                    main products
                  </Link>
                  .
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={200} className="relative mx-auto w-full max-w-sm">
            {/* Rotating rune ring behind the guardian */}
            <div className="pointer-events-none absolute left-1/2 top-[18%] -z-10 aspect-square w-[130%] -translate-x-1/2">
              <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow opacity-60" aria-hidden>
                <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(142,232,208,0.25)" strokeWidth="0.4" />
                <circle
                  cx="100"
                  cy="100"
                  r="84"
                  fill="none"
                  stroke="rgba(142,232,208,0.35)"
                  strokeWidth="0.6"
                  strokeDasharray="2 6"
                />
                <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(142,232,208,0.15)" strokeWidth="0.4" />
              </svg>
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/20 blur-[90px]" />
            <div className="relative aspect-[1/2] max-h-[640px] overflow-hidden rounded-3xl border border-line-strong shadow-[0_40px_100px_-40px_rgba(142,232,208,0.35)]">
              <Image
                src="/images/guardian-robot.png"
                alt="The Nextron Labs guardian"
                fill
                sizes="(min-width: 1024px) 384px, 90vw"
                className="object-cover transition-transform duration-[2s] ease-out hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-base/70 via-transparent to-transparent" />
              <p className="absolute bottom-5 left-5 eyebrow text-fg-soft">
                Guardian
              </p>
            </div>
          </Reveal>
        </div>

        {/* Principles */}
        <div className="mx-auto mt-28 grid max-w-6xl gap-5 md:grid-cols-3">
          {PRINCIPLES.map((item, index) => (
            <Reveal key={item.title} delay={index * 120} className="h-full">
              <Spotlight className="h-full rounded-2xl border border-line bg-panel/80 p-7 transition-colors duration-500 hover:border-line-strong">
                <div className="relative z-[3] flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-accent-soft text-accent">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="meta text-fg-muted">0{index + 1}</span>
                </div>
                <h3 className="relative z-[3] mt-8 title">{item.title}</h3>
                <p className="relative z-[3] mt-3 text-body leading-relaxed text-fg-soft">
                  {item.text}
                </p>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── Focus areas ───────────── */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionHeading
              eyebrow="What you'll find"
              title="Areas of work"
              aside={
                <p className="max-w-sm text-body leading-relaxed text-fg-soft">
                  From detection engineering to forensics and AI — grouped by what they help you do.
                </p>
              }
            />
          </Reveal>

          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-[#142120] sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => (
              <Reveal key={category.name} delay={(index % 4) * 80} className="h-full">
                <Link
                  href={`/projects?category=${encodeURIComponent(category.name)}`}
                  className="group relative flex h-full min-h-[240px] flex-col bg-base p-7 transition-colors duration-500 hover:bg-panel"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-5xl text-fg transition-colors group-hover:text-highlight">
                      {String(category.count).padStart(2, "0")}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-fg-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-highlight" />
                  </div>
                  <h3 className="mt-6 title">{category.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-muted">{category.blurb}</p>
                  <p className="mt-auto pt-6 font-mono text-micro leading-relaxed text-fg-muted/80">
                    {category.examples.slice(0, 3).join(" · ")}
                  </p>
                  <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-highlight to-transparent transition-transform duration-700 group-hover:scale-x-100" />
                </Link>
              </Reveal>
            ))}
            <Reveal delay={(categories.length % 4) * 80} className="h-full">
              <Link
                href="/projects"
                className="group relative flex h-full min-h-[240px] flex-col justify-between overflow-hidden bg-accent-soft p-7 transition-colors duration-500 hover:bg-accent/15"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-accent/20 transition-transform duration-700 group-hover:scale-110" />
                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-accent/30 transition-transform duration-700 group-hover:scale-125" />
                <span className="eyebrow text-brand">Everything</span>
                <div>
                  <h3 className="heading-3">
                    Browse all {stats.count} projects
                  </h3>
                  <ArrowRight className="mt-4 h-5 w-5 text-highlight transition-transform duration-300 group-hover:translate-x-1.5" />
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── Featured ───────────── */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionHeading
              eyebrow="Spotlight"
              title="Fresh from the lab"
              aside={
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-2 text-sm text-fg-soft transition-colors hover:text-highlight"
                >
                  Browse all {stats.count} projects
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {featured.map((project, index) => (
              <Reveal key={project.id} delay={index * 120} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Products ───────────── */}
      <section className="px-6 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.25fr]">
          <Reveal>
            <SectionHeading eyebrow="Products" title="What the lab is built around" />
            <p className="mt-7 max-w-md text-body-lg leading-relaxed text-fg-soft">
              Our products look for traces of attackers in places an EDR doesn&apos;t reach. Pick the place you need to
              check and read how the product for it works.
            </p>
            <Link
              href="/products"
              className="group mt-9 btn btn-primary"
            >
              See how they fit your stack
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <ProductIndex />
          </Reveal>
        </div>
      </section>

      {/* ───────────── Closing ───────────── */}
      <section className="px-6 pb-8 pt-16">
        <Reveal className="mx-auto max-w-6xl">
          <div className="relative isolate overflow-hidden rounded-3xl border border-line-strong px-8 py-20 text-center sm:px-16">
            <Image
              src={HERO_ART}
              alt=""
              fill
              sizes="100vw"
              className="-z-10 object-cover object-[50%_14%] opacity-70 brightness-[0.55] contrast-[1.25] saturate-[1.5]"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_20%,transparent_0%,rgba(8,10,10,0.75)_55%,var(--color-base)_100%)]" />
            <h2 className="mx-auto max-w-2xl heading-2">
              Found something useful? <span className="text-sheen font-code">Make it better.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-lg text-fg-soft">
              Issues, ideas and pull requests are welcome in both of our GitHub organisations.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {GITHUB_ORGS.map((org) => (
                <a
                  key={org.name}
                  href={org.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group btn btn-ghost font-mono"
                >
                  github.com/{org.name}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
