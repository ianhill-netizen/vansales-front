/**
 * Makes that already have an editorial brand hub ("{Make} Vans UK"). Their new-van stock hangs UNDER that hub instead of competing with it: the hub links down to the new-van model pages,
 * the make-level /new-vans/{make} page stays out of the index (noindex, follow) and out of the sitemap, and the model pages link back up. Pure data.
 */
export const GUIDE_HUBS: Record<string, { href: string; label: string }> = {
  maxus: { href: "/maxus-vans-uk", label: "Maxus vans UK: the range, who buys them and how they compare" },
};
export const guideHubFor = (makeSlug: string) => GUIDE_HUBS[makeSlug];
