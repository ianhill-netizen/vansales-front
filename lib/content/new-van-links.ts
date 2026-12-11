/**
 * Articles about a van we sell new feed the matching /new-vans page. Two mechanisms, both applied when an article is RENDERED (stored text is never changed):
 *  - an inline link on the FIRST mention of the model, for models with no used-van page that already claims that link (see NEW_VAN_INLINE, used by auto-link.ts);
 *  - a "new from Swiss Vans" box under the article (newVanArticleLinks), for every model whose new page exists, wherever the article mentions it.
 * Only models whose new-van page is guaranteed to exist (they are in lib/listings/new-van-coming-soon.ts: a stock page, or a register-interest page when none is held) are listed. Pure: no I/O.
 */
export interface NewVanArticleTarget { key: string; href: string; label: string; mention: RegExp }

/** Order matters: "PV5 Cargo" before "PV5". */
export const NEW_VAN_ARTICLE_TARGETS: readonly NewVanArticleTarget[] = [
  { key: "kia/pv5-cargo", href: "/new-vans/kia/pv5-cargo", label: "New Kia PV5 Cargo from Swiss Vans", mention: /(?<![\w-])(?:Kia )?PV5 Cargo(?![\w-])/i },
  { key: "kia/pv5", href: "/new-vans/kia/pv5", label: "New Kia PV5 from Swiss Vans", mention: /(?<![\w-])(?:Kia )?PV5(?![\w-])(?! Cargo)/i },
  { key: "volkswagen/id-buzz-cargo", href: "/new-vans/volkswagen/id-buzz-cargo", label: "New Volkswagen ID. Buzz Cargo from Swiss Vans", mention: /(?<![\w-])ID\.?\s?Buzz Cargo(?![\w-])/i },
];

/** Targets that get an inline first-mention link in auto-link.ts: the Kia PV5 pair (no used page competes for those words). The ID. Buzz Cargo mention already links to its used page, so it gets the box only. */
export const NEW_VAN_INLINE: readonly NewVanArticleTarget[] = NEW_VAN_ARTICLE_TARGETS.filter((t) => t.key.startsWith("kia/"));

const textOf = (html: string) => html.replace(/<[^>]*>/g, " ");

/** The new-van pages an article should point to: one per model it mentions, never the page it is on. */
export function newVanArticleLinks(articleHtml: string, selfPath = ""): { href: string; label: string }[] {
  const text = textOf(articleHtml);
  return NEW_VAN_ARTICLE_TARGETS.filter((t) => t.href !== selfPath && t.mention.test(text)).map((t) => ({ href: t.href, label: t.label }));
}
