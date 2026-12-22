"use client"

import { useState } from "react"
import Image from "next/image"
import { Play } from "lucide-react"
import type { ProjectVideo } from "@/lib/projects"

/**
 * Videos of a project page, each next to its title and description. The files are served from
 * public/videos; nothing of a video is loaded until a visitor presses play.
 */
export function ProjectVideos({ videos }: { videos: ProjectVideo[] }) {
  return (
    <div className="space-y-12">
      {videos.map((video) => (
        <div key={video.src} className="grid gap-6 lg:grid-cols-[1fr_300px] lg:gap-14">
          <VideoPlayer video={video} />
          <div className="lg:self-center">
            <h3 className="title">{video.title}</h3>
            <p className="mt-2 meta text-fg-muted">{video.duration} min · no sound</p>
            <p className="mt-4 max-w-2xl text-body leading-relaxed text-fg-soft">{video.description}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function VideoPlayer({ video }: { video: ProjectVideo }) {
  const [started, setStarted] = useState(false)
  const frame = "aspect-video w-full overflow-hidden rounded-xl border border-line bg-[#080a0a]"

  if (started) {
    return (
      <video
        // The play button is gone now, so hand its focus to the player and its keyboard controls.
        ref={(el) => el?.focus({ preventScroll: true })}
        src={video.src}
        aria-label={video.title}
        controls
        autoPlay
        muted
        playsInline
        className={frame}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setStarted(true)}
      aria-label={`Play video: ${video.title} (${video.duration} minutes, no sound)`}
      className={`group relative block transition-colors hover:border-highlight/50 ${frame}`}
    >
      <Image
        src={video.poster}
        alt=""
        fill
        sizes="(min-width: 1152px) 750px, 100vw"
        className="object-cover opacity-75 transition-opacity duration-500 group-hover:opacity-100"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-highlight text-highlight-ink shadow-[0_0_50px_0_var(--color-highlight-glow)] transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16">
          <Play className="ml-0.5 h-5 w-5 fill-current sm:ml-1 sm:h-6 sm:w-6" />
        </span>
      </span>
      <span className="absolute bottom-3 right-3 rounded-md bg-black/80 px-2 py-1 meta text-fg">{video.duration}</span>
    </button>
  )
}
