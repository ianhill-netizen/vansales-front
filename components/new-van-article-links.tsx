import Link from "next/link";
import { newVanArticleLinks } from "@/lib/content/new-van-links";

/** Under an article that mentions a van Swiss Vans sells new: links to the matching /new-vans page(s). Renders nothing otherwise. */
export function NewVanArticleLinks({ html }: { html: string }) {
  const links = newVanArticleLinks(html);
  if (links.length === 0) return null;
  return (
    <aside className="mt-8 rounded-[var(--radius-xl)] border border-border bg-surface-1 p-5" aria-label="New vans from Swiss Vans">
      <p className="font-display text-[length:var(--text-base)] font-bold text-ink-900">Buying new?</p>
      <ul className="mt-2 space-y-1">
        {links.map((l) => <li key={l.href}><Link href={l.href} className="font-semibold text-brand-700 hover:underline">{l.label}</Link></li>)}
      </ul>
    </aside>
  );
}
