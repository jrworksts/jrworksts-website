import type { Request, Response } from "express";
import { articles as staticArticles } from "../client/src/data/articles";
import { capabilityStatements } from "../client/src/data/capabilityStatements";
import { isSearchFocusedInsightCategory, SITE_URL } from "../shared/seo";
import { getAllInsightsArticles } from "./db";

const staticPages = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/capabilities", changefreq: "monthly", priority: "0.95" },
  { path: "/capability-statements", changefreq: "monthly", priority: "0.9" },
  ...capabilityStatements.map((statement) => ({ path: statement.path, changefreq: "monthly", priority: "0.8" })),
  { path: "/who-we-serve", changefreq: "monthly", priority: "0.9" },
  { path: "/past-performance", changefreq: "monthly", priority: "0.9" },
  { path: "/contracting", changefreq: "monthly", priority: "0.95" },
  { path: "/accessibility", changefreq: "monthly", priority: "0.9" },
  { path: "/public-agencies", changefreq: "monthly", priority: "0.95" },
  { path: "/higher-education", changefreq: "monthly", priority: "0.9" },
  { path: "/government-teaming", changefreq: "monthly", priority: "0.9" },
  { path: "/destination-place-marketing", changefreq: "monthly", priority: "0.85" },
  { path: "/commodities", changefreq: "monthly", priority: "0.65" },
  { path: "/insights", changefreq: "daily", priority: "0.85" },
  { path: "/about", changefreq: "monthly", priority: "0.75" },
  { path: "/contact", changefreq: "monthly", priority: "0.8" },
  { path: "/commercial-services", changefreq: "monthly", priority: "0.35" },
] as const;

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const lastmod = (date: Date | undefined) =>
  date && !Number.isNaN(date.getTime())
    ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>`
    : "";

export function buildSitemapXml(
  databaseArticles: Array<{ slug: string; category: string; publishedAt: Date }> = []
): string {
  const staticArticleUrls = staticArticles
    .filter((article) => isSearchFocusedInsightCategory(article.category))
    .map((article) => `<url><loc>${SITE_URL}/insights/${escapeXml(article.slug)}</loc><changefreq>monthly</changefreq><priority>0.65</priority></url>`);

  const databaseArticleUrls = databaseArticles
    .filter((article) => isSearchFocusedInsightCategory(article.category))
    .map(
      (article) =>
        `<url><loc>${SITE_URL}/insights/${escapeXml(article.slug)}</loc>${lastmod(article.publishedAt)}<changefreq>monthly</changefreq><priority>0.7</priority></url>`
    );

  const pages = staticPages.map(
    (page) =>
      `<url><loc>${SITE_URL}${page.path}</loc><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${[...pages, ...staticArticleUrls, ...databaseArticleUrls].join("\n  ")}\n</urlset>\n`;
}

export async function sitemapHandler(_req: Request, res: Response) {
  try {
    const articles = await getAllInsightsArticles();
    res
      .status(200)
      .set("Content-Type", "application/xml; charset=utf-8")
      .set("Cache-Control", "public, max-age=300")
      .send(buildSitemapXml(articles));
  } catch (error) {
    console.error("[sitemap] Unable to generate sitemap:", error);
    res.status(503).set("Content-Type", "application/xml; charset=utf-8").send(buildSitemapXml());
  }
}
