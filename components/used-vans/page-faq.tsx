import Link from "next/link";
import type { MoneyPage } from "@/lib/used-vans/money-pages";

export function PageFaq({ page }: { page: MoneyPage }) {
  return (
    <section className="max-w-3xl">
      <h2 className="font-display text-[length:var(--text-xl)] font-bold text-ink-900">{page.faqHeading}</h2>
      {page.faq.map((f) => (
        <div key={f.q} className="mt-4">
          <h3 className="font-semibold text-ink-900">{f.q}</h3>
          <p className="mt-1 text-ink-600">{f.a}</p>
          {f.link && <p className="mt-1"><Link href={f.link.href} className="text-brand-700 hover:underline">{f.link.label}</Link></p>}
        </div>
      ))}
    </section>
  );
}

export const faqJsonLd = (faq: readonly { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
