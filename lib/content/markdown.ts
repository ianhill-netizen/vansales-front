import { finalHref } from "../redirects/final-href.ts";

/** External hosts an article may link to. Everything else is stripped to plain text. */
const ALLOWED_HOSTS = new Set(["service.citroen.com", "public.servicebox.peugeot.com"]);

function externalLink(text: string, url: string): string {
  const u = URL.canParse(url) ? new URL(url) : null;
  if (!u || !(u.hostname === "gov.uk" || u.hostname.endsWith(".gov.uk") || ALLOWED_HOSTS.has(u.hostname))) return text;
  return `<a href="${u.href}" target="_blank" rel="noopener" class="text-brand-700 hover:underline">${text}</a>`;
}

/** Minimal safe markdown → HTML converter. Handles what the seed content uses. */
export function mdToHtml(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inUl = false;
  let inOl = false;
  let isFirstParagraph = true;

  const closeList = () => {
    if (inUl) { out.push("</ul>"); inUl = false; }
    if (inOl) { out.push("</ol>"); inOl = false; }
  };

  const inline = (s: string) => s
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    // vansales.com absolute links → plain text; other external links are stripped unless the host is allowlisted
    .replace(/\[([^\]]+)\]\(https?:\/\/(?:www\.)?vansales\.com[^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\(\/([^)]*)\)/g, (_m, text: string, rest: string) => `<a href="${finalHref(`/${rest}`)}" class="text-brand-700 hover:underline">${text}</a>`)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_m, text: string, url: string) => externalLink(text, url))
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();

    // Headings — once a heading appears, the lede slot is gone
    if (line.startsWith("#### ")) { closeList(); isFirstParagraph = false; out.push(`<h4 class="mt-6 text-[length:var(--text-base)] font-bold text-ink-900">${inline(line.slice(5))}</h4>`); continue; }
    if (line.startsWith("### ")) { closeList(); isFirstParagraph = false; out.push(`<h3 class="mt-8 mb-2 font-display text-[length:var(--text-lg)] font-semibold text-ink-800 tracking-[var(--tracking-tight)]">${inline(line.slice(4))}</h3>`); continue; }
    if (line.startsWith("## ")) { closeList(); isFirstParagraph = false; out.push(`<h2 class="mt-10 mb-3 font-display text-[length:var(--text-xl)] font-bold text-ink-900 tracking-[var(--tracking-tight)]">${inline(line.slice(3))}</h2>`); continue; }
    if (line.startsWith("# ")) { closeList(); isFirstParagraph = false; out.push(`<h1 class="mt-4 font-display text-[length:var(--text-2xl)] font-bold text-ink-900">${inline(line.slice(2))}</h1>`); continue; }

    // Pipe table: a header row, a |---|---| separator row, then body rows (cells may use **bold** and links like any text)
    if (line.startsWith("|") && i + 1 < lines.length && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(lines[i + 1].trim())) {
      closeList();
      isFirstParagraph = false;
      const cells = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) { rows.push(cells(lines[i])); i++; }
      i--;
      out.push(
        `<div class="my-6 overflow-x-auto"><table class="w-full border-collapse text-left text-[length:var(--text-sm)]"><thead><tr>${head.map((c) => `<th class="border-b border-border bg-surface-1 px-3 py-2 font-semibold text-ink-900">${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td class="border-b border-border px-3 py-2 text-ink-700">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
      );
      continue;
    }

    // Horizontal rule
    if (/^[-*]{3,}$/.test(line)) { closeList(); out.push('<hr class="my-8 border-border" />'); continue; }

    // Images
    if (line.startsWith("![")) {
      closeList();
      const m = line.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
      if (m) {
        out.push(`<figure class="my-8"><img src="${m[2]}" alt="${m[1]}" class="w-full rounded-[var(--radius-lg)] object-cover" loading="lazy" /></figure>`);
      }
      continue;
    }

    // Unordered list
    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (inOl) { out.push("</ol>"); inOl = false; }
      if (!inUl) { out.push('<ul class="my-4 space-y-2 pl-5">'); inUl = true; }
      out.push(`<li class="list-disc text-ink-700 leading-relaxed">${inline(line.slice(2))}</li>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      if (inUl) { out.push("</ul>"); inUl = false; }
      if (!inOl) { out.push('<ol class="my-4 space-y-2 pl-5 list-decimal">'); inOl = true; }
      out.push(`<li class="text-ink-700 leading-relaxed">${inline(line.replace(/^\d+\.\s/, ""))}</li>`);
      continue;
    }

    // Blank line
    if (line === "") {
      closeList();
      out.push("");
      continue;
    }

    // Block quote
    if (line.startsWith("> ")) {
      closeList();
      out.push(`<blockquote class="my-6 border-l-4 border-brand-300 pl-5 text-[length:var(--text-md)] italic text-ink-600">${inline(line.slice(2))}</blockquote>`);
      continue;
    }

    // Paragraph — first paragraph is the lede, gets larger treatment
    closeList();
    if (isFirstParagraph) {
      out.push(`<p class="mt-0 text-[length:var(--text-lg)] leading-relaxed text-ink-600 font-medium">${inline(line)}</p>`);
      isFirstParagraph = false;
    } else {
      out.push(`<p class="mt-5 leading-relaxed text-ink-700">${inline(line)}</p>`);
    }
  }

  closeList();
  return out.join("\n");
}
