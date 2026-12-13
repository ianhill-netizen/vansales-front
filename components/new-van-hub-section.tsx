import Link from "next/link";
import { Container } from "@/components/ui";
import { getNewVans, groupModels, newVansPath, formatMonthly } from "@/lib/listings/new-vans";

/** "New {make} vans from Swiss Vans" under a brand hub: one link per model Swiss Vans holds new, with its offer count and from-price. Renders nothing when there are none (or if the stock feed is unreachable: the hub never breaks over it). */
export async function NewVanHubSection({ makeSlug, make }: { makeSlug: string; make: string }) {
  const vans = await getNewVans().catch(() => []);
  const models = groupModels(vans, makeSlug);
  if (models.length === 0) return null;
  return (
    <section aria-labelledby="new-vans-heading" className="border-t border-border">
      <Container className="py-10">
        <h2 id="new-vans-heading" className="font-display text-[length:var(--text-2xl)] font-extrabold text-ink-900">New {make} vans from Swiss Vans</h2>
        <p className="mt-2 max-w-2xl text-[length:var(--text-md)] text-ink-600">Swiss Vans supplies new {make} vans on lease. Prices are the monthly contract hire price, ex VAT, on the term, mileage and initial rental shown on each van; where there is none it says Call for price.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {models.map((m) => (
            <li key={m.slug}>
              <Link href={newVansPath(makeSlug, m.slug)} className="flex h-full flex-col rounded-[var(--radius-lg)] border border-border bg-white p-4 shadow-[var(--shadow-sm)] hover:border-brand-500">
                <span className="font-display text-[length:var(--text-lg)] font-bold text-ink-900">New {m.make} {m.model}</span>
                <span className="mt-1 text-[length:var(--text-sm)] text-ink-600">{m.offers} {m.offers === 1 ? "offer" : "offers"} · {m.inStock} in stock</span>
                <span className="mt-2 text-[length:var(--text-sm)] font-semibold text-ink-900">{formatMonthly(m.fromMonthly)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
