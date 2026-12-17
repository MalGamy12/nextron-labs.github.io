import Image from "next/image"

/** `compactOnPhone` leaves only the mark on narrow screens, where the navbar has no room for the name. */
export function Logo({ size = 28, compactOnPhone = false }: { size?: number; compactOnPhone?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative shrink-0">
        <div className="absolute inset-0 rounded-full bg-[var(--color-accent)] opacity-25 blur-md transition-opacity duration-500 group-hover:opacity-60" />
        <Image src="/images/nextron-logo.png" alt="" width={size} height={size} className="relative" priority />
      </div>
      <span
        className={`whitespace-nowrap text-[15px] font-medium tracking-tight text-[var(--color-text-primary)] ${
          compactOnPhone ? "max-[479px]:hidden" : ""
        }`}
      >
        Nextron <span className="font-serif text-[18px] italic text-[var(--color-accent)]">Labs</span>
      </span>
    </div>
  )
}
