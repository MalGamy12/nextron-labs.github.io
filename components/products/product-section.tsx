import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Reveal } from "@/components/fx/reveal"
import { CloudComparison } from "@/components/products/cloud-comparison"
import { DIAGRAMS } from "@/components/products/diagrams"
import { LabTools } from "@/components/products/lab-tools"
import type { Product } from "@/lib/products"
import { getProject } from "@/lib/projects"

export function ProductSection({ product, flip }: { product: Product; flip: boolean }) {
  const Diagram = DIAGRAMS[product.id]
  // Thunderstorm shows a whole network, so its picture gets the full width below the text.
  const wide = product.id === "thor-thunderstorm"
  const labProjects = product.labProjects.map((id) => {
    const project = getProject(id)
    if (!project) throw new Error(`lib/products.ts: "${product.id}" links to unknown project "${id}"`)
    return project
  })

  const links = [{ href: product.href, label: product.linkLabel }, ...(product.secondLink ? [product.secondLink] : [])]

  const heading = (
    <>
      <p className="text-[15px] text-[var(--color-accent)]">{product.where}</p>
      <h2 className="mt-3 font-display text-5xl leading-[1] tracking-tight text-[var(--color-text-primary)] sm:text-6xl">
        {product.name}
      </h2>
      <p className="mt-6 max-w-xl text-xl leading-snug text-[var(--color-text-primary)]">{product.essence}</p>
    </>
  )

  const details = (
    <>
      <div className="max-w-xl space-y-4 text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
        {product.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="mt-7 max-w-xl border-l-2 border-[var(--color-highlight)]/70 pl-5">
        <p className="text-sm font-medium text-[var(--color-highlight)]">Often misunderstood</p>
        <p className="mt-1.5 leading-relaxed text-[var(--color-text-secondary)]">{product.isNot}</p>
      </div>
    </>
  )

  return (
    <section id={product.id} className="scroll-mt-20 border-t border-[var(--color-border)] px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {wide ? (
          <>
            <Reveal className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
              <div>{heading}</div>
              <div>{details}</div>
            </Reveal>
            <Reveal className="mt-14">
              <Diagram />
            </Reveal>
          </>
        ) : (
          <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-2">
            <Reveal className={`min-w-0 ${flip ? "lg:order-2" : ""}`}>
              {heading}
              <div className="mt-6">{details}</div>
            </Reveal>
            <Reveal delay={120} className="min-w-0">
              <Diagram />
            </Reveal>
          </div>
        )}

        <Reveal className="mt-12">
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
            {product.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-sm text-[var(--color-text-muted)]">{spec.label}</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed text-[var(--color-text-primary)]">{spec.text}</dd>
              </div>
            ))}
          </dl>
          {product.command && (
            <div className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[#0b0e0e] px-5 py-4">
              <p className="text-sm text-[var(--color-text-muted)]">{product.command.note}</p>
              <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[13.5px] text-[#c6f5e7]">
                <code>{product.command.code}</code>
              </pre>
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <div className="flex flex-wrap gap-3">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full border border-[var(--color-highlight)]/40 bg-[var(--color-highlight-soft)] px-5 py-3 text-sm text-[var(--color-highlight)] transition-all duration-300 hover:bg-[var(--color-highlight)]/15 hover:shadow-[0_0_30px_-5px_var(--color-highlight-glow)]"
                >
                  {link.label}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
            {labProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-highlight)]"
              >
                Open source from the lab: {project.name}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </Reveal>

        {product.id === "thor-forensic-lab" && (
          <Reveal className="mt-20">
            <LabTools />
          </Reveal>
        )}
        {product.id === "management-center" && (
          <Reveal className="mt-20">
            <CloudComparison />
          </Reveal>
        )}
      </div>
    </section>
  )
}
