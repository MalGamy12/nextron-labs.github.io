import path from "node:path"
import { fileURLToPath } from "node:url"

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static site for GitHub Pages (https://labs.nextron-systems.com/): `next build` writes everything to out/.
  output: "export",
  trailingSlash: true,
  // Pin the project root; a stray lockfile in a parent directory otherwise makes Turbopack watch far too much.
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // GitHub Pages has no image optimizer. scripts/optimize-images.ts pre-renders WebP variants at these
    // widths before the build, and the loader picks the matching file.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [640, 960, 1280, 1920],
    imageSizes: [64, 128, 256, 384],
  },
}

export default nextConfig
