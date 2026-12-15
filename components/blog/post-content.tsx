import Image from "next/image"
import Link from "next/link"
import Markdown from "react-markdown"
import rehypeHighlight from "rehype-highlight"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"
import { getImageSize } from "@/lib/projects"

/** Renders the Markdown body of a post: GitHub-flavoured (tables, task lists), with highlighted code blocks. */
export function PostContent({ content, slug }: { content: string; slug: string }) {
  return (
    <div className="prose-lab prose-post">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, rehypeHighlight]}
        components={{
          // The page title is the only h1.
          h1: ({ id, children }) => <h2 id={id}>{children}</h2>,
          a: ({ node: _node, href = "", children, ...props }) =>
            /^https?:\/\//.test(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : href.startsWith("/") ? (
              <Link href={href}>{children}</Link>
            ) : (
              <a {...props} href={href}>
                {children}
              </a>
            ),
          table: ({ children }) => (
            <div className="prose-table">
              <table>{children}</table>
            </div>
          ),
          img: ({ src, alt = "", title }) => {
            if (typeof src !== "string") return null
            if (/^https?:\/\//.test(src)) {
              // eslint-disable-next-line @next/next/no-img-element
              return <img src={src} alt={alt} title={title} loading="lazy" />
            }
            const size = getImageSize(src)
            if (!size) {
              throw new Error(`Blog post "${slug}": image ${src} not found; put it in public/images/blog/`)
            }
            return <Image src={src} alt={alt} title={title} {...size} sizes="(min-width: 800px) 720px, 100vw" />
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  )
}
