import type { InsightsArticle } from "../drizzle/schema";
import snapshot from "../content/insights.json";

type SnapshotArticle = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  readTime: string;
  featured: number;
  publishedAt: string;
  createdAt: string;
};

/**
 * Insights articles bundled with the site source. Used when no DATABASE_URL is
 * configured, so the public site needs no database. Ids are stable by position.
 */
const bundledArticles: InsightsArticle[] = (snapshot as SnapshotArticle[]).map(
  (article, index) => ({
    id: index + 1,
    slug: article.slug,
    title: article.title,
    category: article.category,
    excerpt: article.excerpt,
    body: article.body,
    readTime: article.readTime,
    featured: article.featured === 1 ? 1 : 0,
    publishedAt: new Date(article.publishedAt),
    createdAt: new Date(article.createdAt),
  })
);

/** Live bundled articles newest-first; future-dated entries stay hidden until publish time. */
export function getBundledInsightsArticles(now = new Date()): InsightsArticle[] {
  return bundledArticles
    .filter(article => article.publishedAt.getTime() <= now.getTime())
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

export function getBundledInsightsArticleBySlug(
  slug: string,
  now = new Date()
): InsightsArticle | undefined {
  return getBundledInsightsArticles(now).find(article => article.slug === slug);
}
