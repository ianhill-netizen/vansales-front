import { makeVansPath } from "./make-url";
import { ALL_MAKES, getMakeBySlug } from "@/lib/taxonomy/van-makes";
import { CATEGORIES } from "./categories";
import { getCompetitors } from "./competitors";
import type { InternalLink } from "@/components/seo/internal-links";
import type { ModelStat } from "./catalogue";
import { categoryPath, modelPagePath } from "../used-vans/paths";

/* Builders for the link blocks used on every make / model / category page. Anchor text is descriptive, never "click here". Make and body-type links carry just the name: the block heading ("All makes", "Browse by body type") gives the context, and the repeated "vans for sale" suffix was keyword stuffing. */

export function makeLinks(excludeSlug?: string): InternalLink[] {
  return ALL_MAKES.filter((m) => m.slug !== excludeSlug).map((m) => ({ href: makeVansPath(m.slug), label: m.name }));
}

export function categoryLinks(excludeSlug?: string): InternalLink[] {
  return CATEGORIES.filter((c) => c.slug !== excludeSlug).map((c) => ({ href: categoryPath(c.slug), label: c.label.charAt(0).toUpperCase() + c.label.slice(1) }));
}

export function modelLinksOfMake(makeSlug: string, excludeModel?: string): InternalLink[] {
  const mk = getMakeBySlug(makeSlug);
  if (!mk) return [];
  return mk.models.filter((m) => m.slug !== excludeModel).map((m) => ({ href: modelPagePath(mk.slug, m.slug), label: `${mk.name} ${m.name} for sale` }));
}

export function competitorLinks(makeSlug: string, modelSlug: string): InternalLink[] {
  return getCompetitors(makeSlug, modelSlug).map((c) => ({ href: c.href, label: `${c.label} for sale` }));
}

export function popularModelLinks(models: Pick<ModelStat, "makeSlug" | "modelSlug" | "makeName" | "name">[]): InternalLink[] {
  return models.map((m) => ({ href: modelPagePath(m.makeSlug, m.modelSlug), label: `${m.makeName} ${m.name} for sale` }));
}
