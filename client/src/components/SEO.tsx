import { Helmet } from "react-helmet-async";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@shared/seo";

const TWITTER_HANDLE = "@jrworksts";
const LOGO_URL = `${SITE_URL}/assets/jrworks-logo_56c8c8cb.png`;

interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  articlePublishedTime?: string;
  articleAuthor?: string;
  noIndex?: boolean;
  /** Pass a pre-built JSON-LD object to inject as a <script type="application/ld+json"> */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export default function SEO({
  title,
  description,
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  articlePublishedTime,
  articleAuthor,
  noIndex = false,
  jsonLd,
}: SEOProps) {
  // The SSR runtime owns crawler-facing metadata. Helmet resumes responsibility
  // after hydration for browser-only navigation between public routes.
  if (typeof window === "undefined") return null;
  const fullTitle = title.includes(SITE_NAME)
    ? title
    : `${title} | ${SITE_NAME}`;
  const canonicalUrl = canonical
    ? `${SITE_URL}${canonical}`
    : undefined;
  const resolvedJsonLd = jsonLd ?? (ogType === "website" ? [buildOrganizationSchema(), buildWebSiteSchema()] : undefined);

  return (
    <Helmet>
      {/* Primary */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Article-specific OG */}
      {ogType === "article" && articlePublishedTime && (
        <meta property="article:published_time" content={articlePublishedTime} />
      )}
      {ogType === "article" && articleAuthor && (
        <meta property="article:author" content={articleAuthor} />
      )}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={TWITTER_HANDLE} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* JSON-LD Structured Data */}
      {resolvedJsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(Array.isArray(resolvedJsonLd) ? resolvedJsonLd : [resolvedJsonLd])}
        </script>
      )}
    </Helmet>
  );
}

/** Helpers to build common JSON-LD objects */

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: "JRWorksTS",
    url: SITE_URL,
    logo: LOGO_URL,
    description:
      "SBA HUBZone Certified full-service agency helping public agencies, higher education institutions, destination organizations, and mission-led programs communicate clearly, improve digital access, engage audiences, and deliver measurable results.",
    founder: {
      "@type": "Person",
      name: "Jeremy Wells",
    },
    sameAs: [],
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
  };
}

export function buildArticleSchema({
  title,
  description,
  slug,
  datePublished,
  dateModified,
  ogImage,
}: {
  title: string;
  description: string;
  slug: string;
  datePublished: string;
  dateModified?: string;
  ogImage?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: `${SITE_URL}/insights/${slug}`,
    datePublished,
    ...(dateModified ? { dateModified } : {}),
    author: {
      "@type": "Person",
      name: "Jeremy Wells",
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: LOGO_URL,
      },
    },
    image: ogImage ?? DEFAULT_OG_IMAGE,
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
