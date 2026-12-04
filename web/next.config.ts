import type { NextConfig } from "next";

/**
 * Static export: `next build` writes plain HTML/CSS/JS to `out/`, which Cloudflare Pages serves for free.
 * - Live data (pairings, clock, notes) loads in the browser from the Ktor API + SSE.
 * - When event details change, Ktor calls a Cloudflare Pages deploy hook to rebuild.
 * If you later need server rendering (e.g. logged-in pages), switch to the OpenNext Cloudflare adapter.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
