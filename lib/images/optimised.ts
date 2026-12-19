/**
 * A bucket picture used in a plain <img> (guide bodies are HTML strings, so they cannot use next/image), routed through the same optimiser next/image uses: resized and served as AVIF / WebP instead of the multi-megabyte original.
 * Only the vansales photo bucket is allowed by next.config.ts (images.remotePatterns); widths and quality must be in its allow-lists (default device sizes, qualities 70 and 85), or the optimiser answers 400. Any other URL is returned untouched.
 * Keep PHOTO_HOST in step with components/photo.tsx (it is repeated here so this file can be tested without the Next runtime).
 */
const PHOTO_HOST = "vansales-images-781856667851-eu-west-2.s3.eu-west-2.amazonaws.com";
export const BODY_IMAGE_WIDTHS = [640, 1080] as const;   // the body column is at most ~768px wide: 1080 covers a 2x phone, 640 a 1x one

const optimiserUrl = (url: string, w: number) => `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=70`;

/** True when the optimiser will accept this URL (it only fetches from the vansales photo bucket). */
export function isBucketImage(url: string): boolean {
  try { return new URL(url).hostname === PHOTO_HOST; } catch { return false; }
}

export function optimisedImg(url: string): { src: string; srcSet?: string; sizes?: string } {
  let host = "";
  try { host = new URL(url).hostname; } catch { /* not absolute: leave as is */ }
  if (host !== PHOTO_HOST) return { src: url };
  return {
    src: optimiserUrl(url, BODY_IMAGE_WIDTHS[1]),
    srcSet: BODY_IMAGE_WIDTHS.map((w) => `${optimiserUrl(url, w)} ${w}w`).join(", "),
    sizes: "(min-width: 768px) 768px, 100vw",
  };
}
