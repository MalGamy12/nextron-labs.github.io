import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PRODUCTS } from "@/lib/products"

/** "Where is the evidence?" → product. Links to the sections of /products. */
export function ProductIndex({ className = "" }: { className?: string }) {
  return (
    <ul
      className={`divide-y divide-line overflow-hidden rounded-3xl border border-line-strong bg-base/80 ${className}`}
    >
      {PRODUCTS.map((product) => (
        <li key={product.id}>
          <Link
            href={`/products#${product.id}`}
            className="group flex items-center gap-4 px-5 py-4 transition-colors duration-300 hover:bg-accent-soft sm:px-7 sm:py-5"
          >
            <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-[1.15fr_1fr] sm:items-baseline">
              <span className="text-body leading-snug text-fg-soft">{product.where}</span>
              <span className="title transition-colors group-hover:text-highlight">
                {product.name}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-fg-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-highlight" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
