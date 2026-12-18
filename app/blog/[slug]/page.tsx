import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { PostContent } from "@/components/blog/post-content"
import { PageBackdrop } from "@/components/page-backdrop"
import { getBlogPost, getBlogPosts } from "@/lib/blog"
import { formatDay } from "@/lib/format"

interface PostPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  const slugs = getBlogPosts().map(({ slug }) => ({ slug }))
  // A static export fails when a dynamic route has no pages, so without posts one "not found" page is built.
  return slugs.length > 0 ? slugs : [{ slug: "_" }]
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = getBlogPost((await params).slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.summary || undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary || undefined,
      publishedTime: post.date,
      images: [post.titleImage ?? "/images/hero-art.jpg"],
    },
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const post = getBlogPost((await params).slug)
  if (!post) notFound()

  const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

  return (
    <article className="relative isolate">
      <PageBackdrop position="50% 10%" />
      <div className="mx-auto max-w-3xl px-4 pb-12 pt-32 sm:px-6">
        <Link
          href="/blog"
          className="rise group inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-black/40 px-3.5 py-1.5 text-sm text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-highlight)]/40 hover:text-[var(--color-highlight)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          All posts
        </Link>

        <header className="mt-10">
          <p className="rise font-mono text-xs text-[var(--color-text-muted)]" style={delay(60)}>
            <time dateTime={post.date}>{formatDay(post.date)}</time>
            {post.author && ` · ${post.author}`} · {post.readingMinutes} min read
            {post.draft && <span className="text-[var(--color-highlight)]"> · Draft, not published</span>}
          </p>
          <h1
            className="rise mt-4 font-display text-4xl leading-[1.05] tracking-tight text-[var(--color-text-primary)] sm:text-6xl"
            style={delay(120)}
          >
            {post.title}
          </h1>
          {post.summary && (
            <p className="rise mt-6 text-lg leading-relaxed text-[var(--color-text-secondary)]" style={delay(180)}>
              {post.summary}
            </p>
          )}
          {post.tags.length > 0 && (
            <ul className="rise mt-6 flex flex-wrap gap-2" style={delay(240)}>
              {post.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-[var(--color-border)] px-3 py-1 font-mono text-xs text-[var(--color-text-muted)]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </header>

        {post.titleImage && (
          <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl border border-[var(--color-border)]">
            <Image
              src={post.titleImage}
              alt=""
              fill
              priority
              sizes="(min-width: 800px) 720px, 100vw"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-12">
          <PostContent content={post.content} slug={post.slug} />
        </div>
      </div>
    </article>
  )
}
