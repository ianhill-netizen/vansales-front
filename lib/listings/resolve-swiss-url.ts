import { productSlugFromUrl } from "./swiss-product.ts";

/**
 * A new van's canonical is its swissvans.com product page (new-van-format.ts newVanSeo). The importer wrote that URL once, and swissvans.com has since renamed some products, so a stored URL can now 301 elsewhere: a canonical must name the final page, never a redirect.
 * Returns the URL to use: the same URL when it answers 200 (or cannot be checked right now: a blip must not change a canonical), the final /product/ page when it redirects to one, and null when it ends anywhere else (a category page, a 404): those are not "this van", so the listing keeps its own canonical.
 */
type Head = (url: string) => Promise<{ status: number; location: string | null }>;

const TTL_MS = 6 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; value: string | null }>();

const realHead: Head = async (url) => {
  const res = await fetch(url, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(5_000) });
  return { status: res.status, location: res.headers.get("location") };
};

export async function resolveSwissProductUrl(url: string, head: Head = realHead, now = Date.now()): Promise<string | null> {
  const hit = cache.get(url);
  if (hit && now - hit.at < TTL_MS) return hit.value;
  let value: string | null;
  try {
    let cur = url;
    value = null;
    for (let hop = 0; hop < 4; hop++) {
      const { status, location } = await head(cur);
      if (status >= 300 && status < 400 && location) {
        cur = new URL(location, cur).toString();
        continue;
      }
      value = status === 200 && productSlugFromUrl(cur) ? cur : null;
      break;
    }
  } catch {
    return url;   // swissvans.com unreachable: keep what we have, and do not cache the guess
  }
  cache.set(url, { at: now, value });
  return value;
}
