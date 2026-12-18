import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Reveal } from "@/components/fx/reveal"
import { USE_CASE_ART } from "@/components/products/use-case-art"
import { USE_CASES } from "@/components/products/use-case-data"
import { PRODUCTS } from "@/lib/products"

const SHORT_NAMES: Record<string, string> = { "management-center": "Management Center" }

function productName(id: string) {
  const product = PRODUCTS.find((entry) => entry.id === id)
  if (!product) throw new Error(`components/products/use-cases.tsx: unknown product "${id}"`)
  return SHORT_NAMES[id] ?? product.name
}

/** The jobs people use the products for, as four cards. The security cycle links to them by id. */
export function UseCases() {
  return (
    <ol className="grid gap-5 lg:grid-cols-2">
      {USE_CASES.map((useCase, index) => {
        const Art = USE_CASE_ART[useCase.id]
        if (!Art) throw new Error(`components/products/use-cases.tsx: no illustration for "${useCase.id}"`)
        return (
        <li key={useCase.id} id={useCase.id} className="scroll-mt-24">
          <Reveal delay={(index % 2) * 120} className="h-full">
            <article className="flex h-full flex-col rounded-3xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 p-6 sm:p-8">
              <Art />
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-2 font-display text-2xl leading-none text-[var(--color-text-muted)]">0{index + 1}</span>
                {useCase.products.map((id) => (
                  <Link
                    key={id}
                    href={`/products#${id}`}
                    className="inline-flex rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] px-3 py-1 text-sm text-[var(--color-accent)] transition-colors duration-300 hover:border-[var(--color-accent)]"
                  >
                    {productName(id)}
                  </Link>
                ))}
              </div>
              <h3 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-[var(--color-text-primary)]">
                {useCase.title}
              </h3>
              <p className="mt-4 text-[16px] leading-relaxed text-[var(--color-text-secondary)]">{useCase.text}</p>
              <dl className="mt-6 border-t border-[var(--color-border)]">
                {useCase.steps.map((step) => {
                  const numbered = /^\d+$/.test(step.label)
                  return (
                    <div
                      key={step.label}
                      className={`grid gap-x-5 gap-y-1 border-b border-[var(--color-border)] py-3.5 text-[15px] leading-relaxed ${numbered ? "grid-cols-[1.5rem_1fr]" : "sm:grid-cols-[9rem_1fr]"}`}
                    >
                      <dt className={numbered ? "font-display text-xl leading-snug text-[var(--color-accent)]" : "text-[var(--color-accent)]"}>
                        {step.label}
                      </dt>
                      <dd className="text-[var(--color-text-primary)]">{step.text}</dd>
                    </div>
                  )
                })}
              </dl>
              {useCase.sources.length > 0 && (
                <p className="mt-auto flex flex-wrap gap-x-7 gap-y-2 pt-6">
                  {useCase.sources.map((source) => (
                    <a
                      key={source.href}
                      href={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-[15px] text-[var(--color-highlight)]"
                    >
                      {source.label}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  ))}
                </p>
              )}
            </article>
          </Reveal>
        </li>
        )
      })}
    </ol>
  )
}
