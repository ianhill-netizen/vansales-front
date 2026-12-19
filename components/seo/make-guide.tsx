import Link from "next/link";
import { Container } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import type { MakeGuide } from "@/lib/seo/make-guides";

const link = "font-semibold text-brand-700 hover:underline";
const h2 = "font-display text-[length:var(--text-xl)] font-bold text-ink-900";

/** Make-specific buying guide under the stock grid (lib/seo/make-guides.ts): which model suits which job, what to check, FAQs with their FAQPage markup (same data, so they cannot drift). */
export function MakeGuideSection({ makeName, guide, modelHref }: { makeName: string; guide: MakeGuide; modelHref: (modelSlug: string) => string | null }) {
  return (
    <Container className="pb-10">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }} />
      <div className="max-w-3xl space-y-10 text-[length:var(--text-md)] leading-relaxed text-ink-600">
        <section aria-labelledby="make-guide-models" className="space-y-4">
          <h2 id="make-guide-models" className={h2}>Which {makeName} van suits you?</h2>
          {guide.intro.map((p) => <p key={p}>{p}</p>)}
          {guide.models.map((m) => {
            const href = modelHref(m.slug);
            return (
              <div key={m.slug}>
                <h3 className="font-display text-[length:var(--text-md)] font-bold text-ink-900">
                  {href ? <Link href={href} className={link}>{makeName} {m.name}</Link> : <>{makeName} {m.name}</>}
                </h3>
                <p className="mt-1">{m.text}</p>
              </div>
            );
          })}
        </section>

        <section aria-labelledby="make-guide-checks" className="space-y-4">
          <h2 id="make-guide-checks" className={h2}>Buying a used {makeName} van: what to check</h2>
          <ul className="list-disc space-y-2 pl-6">
            {guide.checks.map((c) => <li key={c}>{c}</li>)}
          </ul>
          <p>
            Our <Link href="/blog" className={link}>van buying guides</Link> go through the paperwork, the history check and the test drive step by step.
          </p>
        </section>

        <section aria-labelledby="make-guide-faq" className="space-y-4">
          <h2 id="make-guide-faq" className={h2}>{makeName} van questions answered</h2>
          <dl className="divide-y divide-border overflow-hidden rounded-[var(--radius-xl)] border border-border bg-white">
            {guide.faqs.map((f) => (
              <div key={f.q} className="px-5 py-4">
                <dt className="font-display text-[length:var(--text-md)] font-bold text-ink-900">{f.q}</dt>
                <dd className="mt-1 text-[length:var(--text-sm)] leading-relaxed text-ink-600">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </Container>
  );
}
