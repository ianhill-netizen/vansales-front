import type { NextConfig } from "next";
import { buildRedirects } from "./lib/redirects/all";
import { WWW_TO_APEX_REDIRECT } from "./lib/redirects/www";

const nextConfig: NextConfig = {
  // Trailing slashes are handled in proxy.ts instead of by Next, so a legacy URL with a trailing slash reaches its final page in ONE redirect (Next used to spend a separate 308 stripping the slash first). proxy.ts still 308s every other slash URL.
  skipTrailingSlashRedirect: true,
  // Advert photos and dealer images are in one S3 bucket: next/image resizes them to what the screen needs and serves AVIF / WebP (components/photo.tsx).
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 85],
    remotePatterns: [{ protocol: "https", hostname: "vansales-images-781856667851-eu-west-2.s3.eu-west-2.amazonaws.com" }],
  },
  // /new-vans is a live section again (app/(main)/new-vans): its old retire-time 301s (index -> /van-news, guides -> /vans/...) are gone. Redirects here are 301s via statusCode, not Next's 308.
  async redirects() {
    return [WWW_TO_APEX_REDIRECT, ...buildRedirects()];
  },
  // The share-image routes read fonts and make logos from disk at request time; make sure they ship with the functions.
  outputFileTracingIncludes: {
    "/**/opengraph-image*": ["./assets/og/**", "./public/logos/**"],
    "/api/og/[slug]": ["./assets/og/**"],
  },
};

export default nextConfig;
