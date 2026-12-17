import type { CSSProperties } from "react"
import type { Metadata } from "next"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { PageBackdrop } from "@/components/page-backdrop"
import { Reveal } from "@/components/fx/reveal"
import { CoverageTimeline } from "@/components/products/coverage-timeline"
import { ProductIndex } from "@/components/products/product-index"
import { ProductSection } from "@/components/products/product-section"
import { FREE_EDITIONS, PRODUCTS } from "@/lib/products"
import { COMPANY_URL } from "@/lib/site"

export const metadata: Metadata = {
  title: "Products",
  description:
    "What THOR, THOR Cloud, Management Center, THOR Thunderstorm, Aurora and Valhalla do, where they run and how they fit next to your AV, EDR and SIEM. Written for technical readers.",
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

const GAPS = [
  {
    title: "More than malware",
    text: "Web shells, renamed admin tools, the output of a password dumper, an odd scheduled task. None of these has to be malware to show that somebody was there.",
  },
  {
    title: "More than managed endpoints",
    text: "Disk images, backups, old servers, firewalls, hypervisors and control systems. An EDR agent covers few of them, and attackers know it.",
  },
  {
    title: "More than today",
    text: "A rule we write this week can match a file that was dropped last year. You don't need to have recorded the attack when it happened.",
  },
]

/** Daily averages from https://www.nextron-systems.com/2026/06/19/oss-artifact-scanning-at-scale/ */
const FUNNEL = [
  { value: "114,000", text: "new packages and extensions scanned per day" },
  { value: "4,600", text: "have at least one finding and go to an LLM for triage" },
  { value: "100", text: "are left for an analyst to review" },
]

export default function ProductsPage() {
  return (
    <div className="relative isolate">
      <PageBackdrop position="50% 24%" />

      {/* ───────────── Intro and index ───────────── */}
      <div className="mx-auto grid max-w-[75rem] items-center gap-x-14 gap-y-12 px-6 pb-24 pt-32 sm:pt-36 lg:grid-cols-[1fr_1.1fr] lg:pt-44">
        <header>
          <h1 className="rise font-serif text-5xl leading-[0.95] tracking-tight text-[var(--color-text-primary)] sm:text-7xl">
            Find what your EDR <span className="text-sheen italic">didn&apos;t see</span>
          </h1>
          <p
            className="rise mt-7 max-w-xl text-lg leading-relaxed text-[var(--color-text-secondary)]"
            style={delay(100)}
          >
            The tools in this lab are free. They grew around the products we build at Nextron Systems: scanners, an
            endpoint agent and rule feeds that look for traces of attackers. This page explains what each product does,
            where it runs and what people often get wrong about it.
          </p>
        </header>
        <div className="rise" style={delay(200)}>
          <p className="mb-4 text-lg text-[var(--color-text-primary)]">Where do you need to look?</p>
          <ProductIndex />
        </div>
      </div>

      {/* ───────────── Place in the stack ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-2 lg:items-end">
            <h2 className="font-serif text-5xl leading-[1] tracking-tight text-[var(--color-text-primary)] sm:text-6xl">
              Keep your AV, EDR and SIEM
            </h2>
            <p className="max-w-xl text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              They stop and record attacks as they happen. Our scanners answer a different question: has somebody already
              been here? For that, they examine the system itself and not the alerts about it.
            </p>
          </Reveal>
          <Reveal className="mt-14">
            <CoverageTimeline />
          </Reveal>
          <Reveal className="mt-16 grid gap-x-10 gap-y-10 md:grid-cols-3">
            {GAPS.map((gap) => (
              <div key={gap.title}>
                <h3 className="font-serif text-2xl text-[var(--color-text-primary)]">{gap.title}</h3>
                <p className="mt-3 leading-relaxed text-[var(--color-text-secondary)]">{gap.text}</p>
              </div>
            ))}
          </Reveal>
          <Reveal className="mt-16">
            <p className="max-w-3xl font-serif text-3xl leading-tight text-[var(--color-text-primary)] sm:text-4xl">
              All products draw on the same research: more than 30,000 YARA rules, Sigma rules and IOCs, maintained by
              our own team.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────────── Products ───────────── */}
      {PRODUCTS.map((product, index) => (
        <ProductSection key={product.id} product={product} flip={index % 2 === 1} />
      ))}

      {/* ───────────── Supply chain preview ───────────── */}
      <section id="supply-chain" className="scroll-mt-20 px-6 pb-20 sm:pb-28">
        <Reveal className="mx-auto max-w-6xl">
          <div className="rounded-[2rem] border border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] p-7 sm:p-12">
            <div className="grid gap-x-16 gap-y-6 lg:grid-cols-2">
              <div>
                <p className="text-[15px] text-[var(--color-accent)]">In development</p>
                <h2 className="mt-3 font-serif text-4xl leading-[1.05] tracking-tight text-[var(--color-text-primary)] sm:text-5xl">
                  Next for Valhalla: software artifacts
                </h2>
              </div>
              <div className="max-w-xl space-y-4 text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
                <p>
                  YARA and Sigma feeds are available today. We are working on extending the service to software artifacts,
                  to help you detect supply-chain threats.
                </p>
                <p>
                  We already scan new releases on npm, PyPI, crates.io, NuGet and several extension marketplaces with THOR
                  Thunderstorm. An average day looks roughly like this:
                </p>
              </div>
            </div>
            <dl className="mt-12 grid gap-8 sm:grid-cols-3">
              {FUNNEL.map((step) => (
                <div key={step.value} className="flex flex-col-reverse justify-end border-t border-[var(--color-accent)]/30 pt-5">
                  <dt className="mt-2 max-w-[17rem] leading-snug text-[var(--color-text-secondary)]">{step.text}</dt>
                  <dd className="font-serif text-5xl text-[var(--color-text-primary)]">{step.value}</dd>
                </div>
              ))}
            </dl>
            <a
              href={`${COMPANY_URL}/2026/06/19/oss-artifact-scanning-at-scale/`}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-10 inline-flex items-center gap-2 text-[15px] text-[var(--color-highlight)]"
            >
              How the pipeline works
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </Reveal>
      </section>

      {/* ───────────── Try it ───────────── */}
      <section className="border-t border-[var(--color-border)] px-6 pb-8 pt-20 sm:pt-28">
        <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <h2 className="font-serif text-5xl leading-[1] tracking-tight text-[var(--color-text-primary)] sm:text-6xl">
              Try it yourself first
            </h2>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              Three products have a free edition. They use open-source rules, so they find less than the full versions, but
              you see how the tools work on your own systems.
            </p>
            <a
              href={`${COMPANY_URL}/get-started/`}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-9 inline-flex items-center gap-2 rounded-full bg-[var(--color-highlight)] px-6 py-3.5 text-sm font-medium text-[var(--color-highlight-ink)] shadow-[0_0_50px_-8px_var(--color-highlight-glow)] transition-all duration-300 hover:shadow-[0_0_60px_0_var(--color-highlight-glow)]"
            >
              Ask for a full version
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </Reveal>
          <Reveal delay={120}>
            <ul className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
              {FREE_EDITIONS.map((edition) => (
                <li key={edition.name}>
                  <a
                    href={edition.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-6 py-6"
                  >
                    <span>
                      <span className="block font-serif text-3xl text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-highlight)]">
                        {edition.name}
                      </span>
                      <span className="mt-1 block text-[var(--color-text-secondary)]">{edition.text}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--color-text-muted)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-highlight)]" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
