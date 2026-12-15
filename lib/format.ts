export const LANGUAGE_COLORS: Record<string, string> = {
  Go: "#00ADD8",
  Python: "#5B9BD5",
  Rust: "#DEA584",
  PowerShell: "#5391FE",
  "C++": "#F34B7D",
  C: "#A8B9CC",
  "C#": "#68B946",
  JavaScript: "#F1E05A",
  TypeScript: "#3178C6",
  Shell: "#89E051",
  HTML: "#E34C26",
  YARA: "#8EE8D0",
  Batchfile: "#C1F12E",
  Dockerfile: "#384D54",
  Java: "#B07219",
  Lua: "#000080",
}

export function languageColor(language?: string): string {
  return (language && LANGUAGE_COLORS[language]) || "#8ee8d0"
}

export function formatMonth(iso?: string): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
}

/** "December 15, 2026" for a YYYY-MM-DD date, independent of the build machine's time zone. */
export function formatDay(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

export function formatStars(stars?: number): string | null {
  if (stars === undefined || stars === null) return null
  if (stars >= 1000) return `${(stars / 1000).toFixed(stars >= 10000 ? 0 : 1)}k`
  return String(stars)
}

/** Small deterministic PRNG so generated covers look the same on server and client. */
export function seeded(seedText: string) {
  let h = 2166136261
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  let state = h >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function initials(name: string): string {
  const parts = name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[\s_\-.]+/)
    .filter(Boolean)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase() + parts[0].charAt(1)
  return (parts[0][0] + parts[1][0]).toUpperCase()
}
