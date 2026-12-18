import Image from "next/image"

/** `compactOnPhone` leaves only the mark on narrow screens, where the navbar has no room for the name. */
export function Logo({ size = 28, compactOnPhone = false }: { size?: number; compactOnPhone?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative shrink-0">
        <div className="absolute inset-0 rounded-full bg-accent opacity-25 blur-md transition-opacity duration-500 group-hover:opacity-60" />
        <Image src="/images/nextron-logo.png" alt="" width={size} height={size} className="relative" priority />
      </div>
      <span
        className={`whitespace-nowrap text-body font-medium tracking-tight text-fg ${
          compactOnPhone ? "max-[479px]:hidden" : ""
        }`}
      >
        Nextron <span className="font-mono font-medium tracking-[-0.03em] text-accent">Labs</span>
      </span>
    </div>
  )
}
