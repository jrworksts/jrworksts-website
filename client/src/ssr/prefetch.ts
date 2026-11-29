import type { QueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { articles as staticArticles } from "@/data/articles";
import { getCapabilityStatement } from "@/data/capabilityStatements";
import { trpc } from "@/lib/trpc";
import {
  DEFAULT_OG_IMAGE,
  isSearchFocusedInsightCategory,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@shared/seo";

export type HeadMeta = {
  title: string;
  description: string;
  ogType?: "website" | "article";
  ogImage?: string;
  publishedTime?: string;
  modifiedTime?: string;
  canonicalPath?: string;
  noindex?: boolean;
  notFound?: boolean;
};

export type SsrPrefetch = {
  insightsList: () => Promise<Array<Record<string, unknown>>>;
  insightBySlug: (slug: string) => Promise<Record<string, unknown> | null>;
};

const pageMeta: Record<string, Omit<HeadMeta, "canonicalPath">> = {
  "/": {
    title: `Public Communication, Digital Access, and Program Impact | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
  },
  "/capabilities": {
    title: `Capabilities | Public Communications, Digital Access, Research, and Modernization | ${SITE_NAME}`,
    description:
      "Explore JRWorks' procurement-ready capabilities in strategic communications, web and digital modernization, accessibility, research, program engagement, and place-based experience.",
  },
  "/capability-statements": {
    title: `Capability Statements | Public Communications, Digital Access, and Program Delivery | ${SITE_NAME}`,
    description:
      "Open a procurement-ready JRWorks capability statement for strategic communications, web modernization, accessibility, research, program engagement, or place and visitor experience.",
  },
  "/who-we-serve": {
    title: `Who We Serve | Public Agencies, Higher Education, Destinations, and Programs | ${SITE_NAME}`,
    description:
      "JRWorks supports public agencies, higher education, destination organizations, community programs, government primes, and public-facing services with communications and digital delivery.",
  },
  "/past-performance": {
    title: `Past Performance | Documented Supportable Scope | ${SITE_NAME}`,
    description:
      "Review documented JRWorks supportable scope across community program support and web, application, maintenance, and technical delivery, presented with responsible verification context.",
  },
  "/contracting": {
    title: `Contracting and Credentials | SBA HUBZone Certified Agency | ${SITE_NAME}`,
    description:
      "JRWorks Technical Solutions LLC is an SBA HUBZone Certified, CMBL-registered full-service agency with UEI MG94GX7CLA77 and CAGE 22WX4.",
  },
  "/accessibility": {
    title: `Digital Accessibility and Document Remediation | ${SITE_NAME}`,
    description:
      "JRWorks provides website and PDF accessibility reviews, document remediation, Section 508 support, WCAG-aware design, and accessible content workflow support.",
  },
  "/public-agencies": {
    title: `Public Agency Communications, Digital Accessibility, and Websites | ${SITE_NAME}`,
    description:
      "JRWorks supports public agencies with strategic communications, public websites, digital accessibility, document remediation, community engagement, research, and performance reporting.",
  },
  "/higher-education": {
    title: `Higher Education and Programs | Enrollment, Digital Access, and Engagement | ${SITE_NAME}`,
    description:
      "JRWorks helps higher education institutions and public programs with enrollment communication, program marketing, accessible digital content, audience research, campaign strategy, and performance insights.",
  },
  "/government-teaming": {
    title: `Government Contractor Teaming | Communications, Accessibility, and Digital Services | ${SITE_NAME}`,
    description:
      "JRWorks supports government primes and technical partners with public-sector communications, web and software, digital accessibility, research, training, creative, and engagement workstreams.",
  },
  "/destination-place-marketing": {
    title: `Destination and Place Marketing | Visitor Experience and Public Websites | ${SITE_NAME}`,
    description:
      "JRWorks helps destination organizations and place-based groups improve visitor information, digital experience, public-facing websites, content, stakeholder communication, accessibility, and reporting.",
  },
  "/commodities": {
    title: `Global Trade and Commodity Sourcing | ${SITE_NAME}`,
    description:
      "JRWorks connects qualified buyers, suppliers, producers, and commercial partners across U.S. and international markets through sourcing, business development, and trade facilitation.",
  },
  "/about": {
    title: `About JRWorks | SBA HUBZone Certified Full-Service Agency | ${SITE_NAME}`,
    description:
      "JRWorks Technical Solutions LLC is an SBA HUBZone Certified full-service agency providing public communication, digital access, research, engagement, accessibility, and program delivery support.",
  },
  "/contact": {
    title: `Contact and Capability Briefing | ${SITE_NAME}`,
    description:
      "Request a JRWorks capabilities statement, schedule a capability briefing, request an accessibility review, discuss a digital project, or explore teaming opportunities.",
  },
  "/bottleneck-check": {
    title: `Commercial Services and Bottleneck Check | ${SITE_NAME}`,
    description:
      "The JRWorks Bottleneck Check is a secondary commercial assessment for private-sector organizations seeking practical help with communications, workflows, technology, and growth systems.",
  },
  "/commercial-services": {
    title: `Commercial Services and Bottleneck Check | ${SITE_NAME}`,
    description:
      "The JRWorks Bottleneck Check is a secondary commercial assessment for private-sector organizations seeking practical help with communications, workflows, technology, and growth systems.",
  },
};

const canonicalStaticPaths: Record<string, string> = {
  "/solutions": "/capabilities",
  "/industries": "/who-we-serve",
  "/case-studies": "/past-performance",
  "/higher-education-programs": "/higher-education",
};

const seed = (queryClient: QueryClient, key: unknown, value: unknown) => {
  (
    queryClient as unknown as {
      setQueryData: (cacheKey: unknown, data: unknown) => void;
    }
  ).setQueryData(key, value);
};

const parseStaticArticleDate = (date: string) => {
  const parsed = new Date(`${date} 1`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

export async function prefetchForPath(
  url: string,
  queryClient: QueryClient,
  prefetch: SsrPrefetch
): Promise<HeadMeta> {
  let pathOnly = url.split("?")[0];
  try {
    pathOnly = decodeURI(pathOnly);
  } catch {
    // Preserve wouter's safe behavior for malformed URLs.
  }
  const path = pathOnly.replace(/\/+$/, "") || "/";

  const capabilityStatementMatch = path.match(
    /^\/capability-statements\/([^/]+)$/
  );
  if (capabilityStatementMatch) {
    const statement = getCapabilityStatement(capabilityStatementMatch[1]);
    if (!statement)
      return {
        title: SITE_NAME,
        description: SITE_DESCRIPTION,
        notFound: true,
      };
    return {
      title: `${statement.label} Capability Statement | ${SITE_NAME}`,
      description: `${statement.description} Review typical deliverables, outcome, relevant NAICS, and delivery context for this JRWorks workstream.`,
      canonicalPath: statement.path,
    };
  }

  if (path === "/insights") {
    const articles = await prefetch.insightsList();
    seed(
      queryClient,
      getQueryKey(trpc.insights.list, undefined, "query"),
      articles
    );
    return {
      title: `Insights | Public Communication, Digital Access, and Program Engagement | ${SITE_NAME}`,
      description:
        "Practical insights on public communication, digital accessibility, program engagement, web modernization, audience research, and accountable digital delivery.",
      canonicalPath: "/insights",
    };
  }

  const articleMatch = path.match(/^\/insights\/([^/]+)$/);
  if (articleMatch) {
    const slug = articleMatch[1];
    const staticArticle = staticArticles.find(article => article.slug === slug);
    if (staticArticle) {
      const publishedTime = parseStaticArticleDate(staticArticle.date);
      return {
        title: `${staticArticle.title} | ${SITE_NAME}`,
        description: staticArticle.excerpt,
        ogType: "article",
        ogImage: DEFAULT_OG_IMAGE,
        publishedTime,
        modifiedTime: publishedTime,
        canonicalPath: path,
        noindex: !isSearchFocusedInsightCategory(staticArticle.category),
      };
    }

    const article = await prefetch.insightBySlug(slug);
    if (!article)
      return {
        title: SITE_NAME,
        description: SITE_DESCRIPTION,
        notFound: true,
      };
    seed(
      queryClient,
      getQueryKey(trpc.insights.bySlug, { slug }, "query"),
      article
    );
    const publishedAt = article.publishedAt;
    const publishedTime =
      publishedAt instanceof Date ? publishedAt.toISOString() : undefined;
    const category =
      typeof article.category === "string" ? article.category : "";
    return {
      title:
        typeof article.title === "string"
          ? `${article.title} | ${SITE_NAME}`
          : SITE_NAME,
      description:
        typeof article.excerpt === "string"
          ? article.excerpt
          : SITE_DESCRIPTION,
      ogType: "article",
      ogImage: DEFAULT_OG_IMAGE,
      publishedTime,
      modifiedTime: publishedTime,
      canonicalPath: path,
      noindex: !isSearchFocusedInsightCategory(category),
    };
  }

  if (
    path === "/admin" ||
    path.startsWith("/admin/") ||
    path === "/bottleneck-check/assessment"
  ) {
    return {
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      noindex: true,
      notFound:
        path.startsWith("/admin/") && path !== "/admin/login"
          ? true
          : undefined,
    };
  }

  const canonicalPath = canonicalStaticPaths[path] ?? path;
  const details = pageMeta[path] ?? pageMeta[canonicalPath];
  if (details) {
    return {
      ...details,
      canonicalPath,
      noindex: path === "/commercial-services" ? false : undefined,
    };
  }

  if (path === "/404")
    return { title: SITE_NAME, description: SITE_DESCRIPTION, notFound: true };
  return { title: SITE_NAME, description: SITE_DESCRIPTION, notFound: true };
}
