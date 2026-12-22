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
        if (!Art) throw new Error(`components/products/use-cases.tsx: no emblem for "${useCase.id}"`)
        return (
        <li key={useCase.id} id={useCase.id} className="scroll-mt-24">
          <Reveal delay={(index % 2) * 120} className="h-full">
            <article className="flex h-full flex-col rounded-3xl border border-line bg-panel/60 p-6 sm:p-8">
              <div className="flex items-start justify-between">
                <Art />
                <span className="font-display text-2xl leading-none text-fg-muted">0{index + 1}</span>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-2">
                {useCase.products.map((id) => (
                  <Link
                    key={id}
                    href={`/products#${id}`}
                    className="inline-flex rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-sm text-accent transition-colors duration-300 hover:border-accent"
                  >
                    {productName(id)}
                  </Link>
                ))}
              </div>
              <h3 className="mt-5 heading-3">
                {useCase.title}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-fg-soft">{useCase.text}</p>
              <dl className="mt-6 border-t border-line">
                {useCase.steps.map((step) => {
                  const numbered = /^\d+$/.test(step.label)
                  return (
                    <div
                      key={step.label}
                      className={`grid gap-x-5 gap-y-1 border-b border-line py-3.5 text-body leading-relaxed ${numbered ? "grid-cols-[1.5rem_1fr]" : "sm:grid-cols-[9rem_1fr]"}`}
                    >
                      <dt className={numbered ? "font-display text-xl leading-snug text-accent" : "text-accent"}>
                        {step.label}
                      </dt>
                      <dd className="text-fg">{step.text}</dd>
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
                      className="group inline-flex items-center gap-1.5 text-body text-highlight"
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
