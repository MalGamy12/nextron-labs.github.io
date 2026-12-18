import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Rss } from "lucide-react"
import { Reveal } from "@/components/fx/reveal"
import { PageBackdrop } from "@/components/page-backdrop"
import { getBlogPosts } from "@/lib/blog"
import { formatDay } from "@/lib/format"

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes from the Nextron Research team: tools, detection engineering and things we learned along the way.",
  alternates: { types: { "application/rss+xml": "/blog/feed.xml" } },
}

export default function BlogPage() {
  const posts = getBlogPosts()

  return (
    <div className="relative isolate">
      <PageBackdrop position="50% 20%" />
      <div className="mx-auto max-w-4xl px-4 pb-12 pt-36 sm:px-6">
        <header className="mb-14">
          <p className="rise font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-highlight)]">Blog</p>
          <h1
            className="rise mt-5 font-display text-5xl leading-[0.95] tracking-tight text-[var(--color-text-primary)] sm:text-7xl"
            style={{ "--delay": "80ms" } as CSSProperties}
          >
            Notes from <span className="text-sheen font-code">the lab</span>
          </h1>
          <div className="rise mt-6 flex flex-wrap items-end justify-between gap-6" style={{ "--delay": "160ms" } as CSSProperties}>
            <p className="max-w-xl text-lg leading-relaxed text-[var(--color-text-secondary)]">
              Tools, detection engineering and things we learned along the way.
            </p>
            <a
              href="/blog/feed.xml"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-black/40 px-3.5 py-1.5 text-sm text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-highlight)]/40 hover:text-[var(--color-highlight)]"
            >
              <Rss className="h-3.5 w-3.5" />
              RSS
            </a>
          </div>
        </header>

        {posts.length === 0 && <p className="py-12 text-[var(--color-text-muted)]">No posts yet.</p>}

        <div className="space-y-5">
          {posts.map((post) => (
            <Reveal key={post.slug} as="article">
              <Link
                href={`/blog/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/80 transition-colors duration-500 hover:border-[var(--color-border-strong)] sm:flex-row"
              >
                {post.titleImage && (
                  <div className="relative aspect-video shrink-0 overflow-hidden sm:aspect-auto sm:w-64">
                    <Image
                      src={post.titleImage}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 256px, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 p-6 sm:p-7">
                  <p className="font-mono text-xs text-[var(--color-text-muted)]">
                    <time dateTime={post.date}>{formatDay(post.date)}</time> · {post.readingMinutes} min
                    {post.draft && <span className="text-[var(--color-highlight)]"> · Draft</span>}
                  </p>
                  <h2 className="mt-3 font-display text-3xl leading-tight text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-highlight)]">
                    {post.title}
                  </h2>
                  {post.summary && (
                    <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{post.summary}</p>
                  )}
                  {post.tags.length > 0 && (
                    <p className="mt-4 font-mono text-xs text-[var(--color-text-muted)]">
                      {post.tags.map((tag) => `#${tag}`).join("  ")}
                    </p>
                  )}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  )
}
