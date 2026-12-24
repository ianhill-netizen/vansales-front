import { bailOutOfPrerenderIfBuilding } from "@/lib/build-resilience";
import { isBucketImage } from "@/lib/images/optimised";
import type { Metadata } from "next";
import { autoLink } from "@/lib/content/auto-link";
import { NewVanArticleLinks } from "@/components/new-van-article-links";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { RelatedLinks } from "@/components/related-links";
import { PrevNext } from "@/components/content-links";
import { getAllGuides } from "@/lib/content/all-guides";
import { mentioning, neighbours } from "@/lib/content/related";
import { getBlogPost, getBlogIndex, getBlogSlugs, formatDate } from "@/lib/content/blog";
import { blogKeywords, matchBlogPosts } from "@/lib/content/cross-links";
import { mdToHtml } from "@/lib/content/markdown";
import { bodyWithImages, getBackendGuide } from "@/lib/content/backend";
import { SITE, absUrl, DEFAULT_OG_IMAGES, ORGANIZATION_SCHEMA } from "@/lib/site";
import { demoteH1 } from "@/lib/content/headings";
import { fitTitle } from "@/lib/seo/title";

interface Props { params: Promise<{ slug: string }> }

// A guide published by Mason lives in vansales-backend, not in content/blog: ISR so a NEW slug works without a rebuild (dynamicParams is on by default), refreshed every 5 minutes.
export const revalidate = 300;

interface PostView {
  title: string;
  metaTitle: string;
  date: string;
  description: string;
  metaDescription?: string;
  heroImage?: string;
  heroAlt?: string;
  html: string;
  fromBackend: boolean;
}

/** The local markdown post first (it wins on a clash); otherwise the guide from vansales-backend. null = no such page (404). Throws when the API is unreachable, so a real page is never cached as a 404. */
async function loadPost(slug: string): Promise<PostView | null> {
  const local = getBlogPost(slug);
  if (local) {
    return { title: local.title, metaTitle: local.metaTitle ?? local.title, date: local.date, description: local.description, metaDescription: local.metaDescription, heroImage: local.heroImage, heroAlt: local.heroAlt, html: mdToHtml(local.body), fromBackend: false };
  }
  const r = await getBackendGuide(slug);
  if (r.status === "missing") return null;
  if (r.status === "unavailable") await bailOutOfPrerenderIfBuilding("API unavailable");
  if (r.status === "unavailable") throw new Error(`guide ${slug} could not be fetched from the API`);
  const g = r.guide;
  return { title: g.h1, metaTitle: g.metaTitle, date: g.date, description: g.description, heroImage: g.heroUrl ?? undefined, heroAlt: g.images.find((i) => i.role === "hero")?.alt || g.h1, html: bodyWithImages(g), fromBackend: true };
}

export async function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let post: PostView | null = null;
  try {
    post = await loadPost(slug);
  } catch {
    return {};
  }
  if (!post) return {};
  const heroUrl = post.heroImage
    ? (post.heroImage.startsWith("http") ? post.heroImage : absUrl(post.heroImage))
    : undefined;
  // The root layout appends " · Vansales" to `title`: fit the title to the budget that leaves room for it, at a word boundary (a hard slice(0, 60) used to cut words in half).
  const fitted = fitTitle(post.metaTitle, ` · ${SITE.name}`);
  const description = (post.metaDescription ?? post.description).slice(0, 155);
  return {
    title: fitted,
    description,
    alternates: { canonical: absUrl(`/blog/${slug}`) },
    twitter: { card: "summary_large_image", title: `${fitted} · ${SITE.name}`, description },
    openGraph: {
    images: DEFAULT_OG_IMAGES,
      title: `${fitted} · ${SITE.name}`,
      description,
      url: absUrl(`/blog/${slug}`),
      type: "article",
      publishedTime: post.date,
      ...(heroUrl && { images: [{ url: heroUrl, width: 1200, height: 600, alt: post.heroAlt ?? post.title }] }),
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await loadPost(slug);
  if (!post) notFound();
  const heroAbs = post.heroImage ? (post.heroImage.startsWith("http") ? post.heroImage : absUrl(post.heroImage)) : undefined;

  // Cross-link data
  const allBlog = getBlogIndex();
  const kws = blogKeywords(post.title, post.description);

  // Related blog posts sharing keywords
  const searchTerms = kws.length ? kws : [post.title.split(" ")[0]];
  const guides = await getAllGuides().catch(() => []); // local posts + the guides Mason publishes, newest first
  // The local matches first, then guides from the backend that name the same thing (they were never linked from a related block before), at most 4.
  const relatedPosts = [...matchBlogPosts(allBlog, searchTerms, slug, 3), ...mentioning(guides, searchTerms.slice(0, 3), 3, slug)]
    .filter((p, i, a) => a.findIndex((q) => q.slug === p.slug) === i)
    .slice(0, 4);
  // Previous / next in publication order: every article is linked from its two neighbours, not only from the /blog index.
  const { newer, older } = neighbours(guides, slug);

  // Category pages inferred from keywords
  const categoryMap: Record<string, { href: string; label: string }> = {
    ford: { href: "/vans/ford-vans-for-sale", label: "Ford vans" },
    volkswagen: { href: "/vans/volkswagen-vans-for-sale", label: "Volkswagen vans" },
    vw: { href: "/vans/volkswagen-vans-for-sale", label: "Volkswagen vans" },
    mercedes: { href: "/vans/mercedes-benz-vans-for-sale", label: "Mercedes-Benz vans" },
    vauxhall: { href: "/vans/vauxhall-vans-for-sale", label: "Vauxhall vans" },
    renault: { href: "/vans/renault-vans-for-sale", label: "Renault vans" },
    citro: { href: "/vans/citroen-vans-for-sale", label: "Citroën vans" },
    peugeot: { href: "/vans/peugeot-vans-for-sale", label: "Peugeot vans" },
    fiat: { href: "/vans/fiat-vans-for-sale", label: "Fiat vans" },
    nissan: { href: "/vans/nissan-vans-for-sale", label: "Nissan vans" },
    toyota: { href: "/vans/toyota-vans-for-sale", label: "Toyota vans" },
    iveco: { href: "/vans/iveco-vans-for-sale", label: "Iveco vans" },
    tipper: { href: "/used-vans/body-type/tipper-for-sale", label: "Tipper vans" },
    luton: { href: "/used-vans/body-type/luton-for-sale", label: "Luton vans" },
    crew: { href: "/used-vans/body-type/crew-van-for-sale", label: "Crew vans" },
    minibus: { href: "/used-vans/body-type/minibus-for-sale", label: "Minibuses" },
    chassis: { href: "/used-vans/body-type/chassis-cab-for-sale", label: "Chassis cabs" },
    dropside: { href: "/used-vans/body-type/dropside-for-sale", label: "Dropside vans" },
    ranger: { href: "/used-vans/body-type/pickup-for-sale", label: "Pickup trucks" },
    hilux: { href: "/used-vans/body-type/pickup-for-sale", label: "Pickup trucks" },
    amarok: { href: "/used-vans/body-type/pickup-for-sale", label: "Pickup trucks" },
    electric: { href: "/electric-vans", label: "Electric vans" },
    ev: { href: "/electric-vans", label: "Electric vans" },
  };

  const seenHrefs = new Set<string>();
  const relatedCategories = kws
    .map((k) => categoryMap[k])
    .filter((c): c is { href: string; label: string } => {
      if (!c || seenHrefs.has(c.href)) return false;
      seenHrefs.add(c.href);
      return true;
    })
    .slice(0, 4);

  const breadcrumbs = [
    { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
    { "@type": "ListItem", position: 2, name: "Blog", item: absUrl("/blog") },
    { "@type": "ListItem", position: 3, name: post.title, item: absUrl(`/blog/${slug}`) },
  ];

  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          datePublished: post.date,
          ...(heroAbs && { image: [heroAbs] }),   // only a real hero image: never a placeholder
          author: ORGANIZATION_SCHEMA,
          publisher: ORGANIZATION_SCHEMA,
          url: absUrl(`/blog/${slug}`),
          description: post.description,
        },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: breadcrumbs },
      ]} />

      <div className="border-b border-border bg-surface-1">
        <Container className="py-10">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[length:var(--text-xs)] uppercase tracking-[var(--tracking-eyebrow)] text-ink-400">
            <Link href="/" className="hover:text-ink-700 transition-colors">Home</Link>
            <span className="text-ink-300">/</span>
            <Link href="/blog" className="hover:text-ink-700 transition-colors">Blog</Link>
            <span className="text-ink-300">/</span>
            <span className="max-w-[200px] truncate font-semibold text-ink-600">{post.title}</span>
          </nav>
          <div className="max-w-[var(--content-max)]">
            {post.date && (
              <div className="flex items-center gap-2 text-[length:var(--text-sm)] text-ink-500">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-500" />
                <time dateTime={post.date} className="font-medium">{formatDate(post.date)}</time>
              </div>
            )}
            <h1 className="mt-3 font-display text-[length:var(--text-3xl)] font-extrabold leading-tight tracking-[var(--tracking-display)] text-ink-900">
              {post.title}
            </h1>
            {post.heroImage && (
              <div className="relative mt-7 aspect-[2/1] overflow-hidden rounded-[var(--radius-lg)]">
                <Image
                  src={post.heroImage}
                  alt={post.heroAlt ?? post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 48rem) 100vw, 48rem"
                  priority
                  quality={70}
                  unoptimized={post.fromBackend && !isBucketImage(post.heroImage)}   // the optimiser only fetches from the photo bucket; a backend picture hosted elsewhere is served as it is
                />
              </div>
            )}
          </div>
        </Container>
      </div>

      <Container className="py-10">
        <div className="mx-auto max-w-[var(--content-max)]">
          <article dangerouslySetInnerHTML={{ __html: demoteH1(autoLink(post.html)) }} />
          <NewVanArticleLinks html={`${post.title} ${post.html}`} />

          <aside className="mt-10 rounded-[var(--radius-xl)] border border-border bg-surface-1 p-5">
            <p className="font-display text-[length:var(--text-base)] font-bold text-ink-900">Selling a van instead?</p>
            <p className="mt-1 text-[length:var(--text-sm)] text-ink-600">How to price it, what paperwork you need and where to list it.</p>
            <Link href="/sell-my-van" className="mt-3 inline-block text-[length:var(--text-sm)] font-semibold text-brand-700 hover:underline">Sell my van →</Link>
          </aside>

          {/* Related cross-links */}
          {(relatedPosts.length > 0 || relatedCategories.length > 0) && (
            <div className="mt-12 border-t border-border pt-8">
              <div className="grid gap-6 md:grid-cols-2">
                {relatedCategories.length > 0 && (
                  <div className="space-y-5">
                    {relatedCategories.length > 0 && (
                      <div className="rounded-[var(--radius-xl)] border border-border bg-white p-5">
                        <RelatedLinks
                          title="Browse van stock"
                          links={relatedCategories}
                          variant="pills"
                        />
                      </div>
                    )}
                  </div>
                )}
                {relatedPosts.length > 0 && (
                  <div className="rounded-[var(--radius-xl)] border border-border bg-white p-5">
                    <RelatedLinks
                      title="Related articles"
                      links={relatedPosts.map((p) => ({ href: `/blog/${p.slug}`, label: p.title }))}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <PrevNext newer={newer} older={older} base="/blog" />

          <div className="mt-10 border-t border-border pt-8">
            <Link href="/blog" className="text-[length:var(--text-sm)] font-semibold text-brand-700 hover:underline">
              ← Back to all guides
            </Link>
          </div>
        </div>
      </Container>
    </>
  );
}
