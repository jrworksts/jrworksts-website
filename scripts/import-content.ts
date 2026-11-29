import "dotenv/config";
import fs from "node:fs/promises";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { insightsArticles, dailyInsightPublications } from "../drizzle/schema";

if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL to your independent website database first.");
const connection = await mysql.createConnection(process.env.DATABASE_URL);
const database = drizzle(connection);
try {
  const articles = JSON.parse(await fs.readFile(new URL("../content/insights.json", import.meta.url), "utf8"));
  const dates = JSON.parse(await fs.readFile(new URL("../content/publication-dates.json", import.meta.url), "utf8"));
  if (!Array.isArray(articles) || !Array.isArray(dates)) throw new Error("Invalid content snapshot.");
  await database.transaction(async (tx) => {
    for (const article of articles) {
      const publishedAt = new Date(article.publishedAt);
      const createdAt = new Date(article.createdAt);
      if (!article.slug || !article.title || typeof article.body !== "string" || !Number.isFinite(publishedAt.getTime()) || !Number.isFinite(createdAt.getTime())) throw new Error("Invalid article data.");
      JSON.parse(article.body);
      await tx.insert(insightsArticles).values({
        slug: article.slug, title: article.title, category: article.category,
        excerpt: article.excerpt, body: article.body, readTime: article.readTime,
        featured: article.featured, publishedAt, createdAt,
      }).onDuplicateKeyUpdate({ set: { slug: article.slug } });
    }
    for (const date of dates) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date.businessDate) || !["scheduled", "published"].includes(date.status) || !articles.some((article) => article.slug === date.articleSlug)) throw new Error("Invalid publication date.");
      await tx.insert(dailyInsightPublications).values({ businessDate: date.businessDate, status: date.status, articleSlug: date.articleSlug }).onDuplicateKeyUpdate({ set: { businessDate: date.businessDate } });
    }
  });
  console.log(`Content import complete: ${articles.length} article records and ${dates.length} publication-date records considered. Existing content was not overwritten. No emails or scheduled jobs ran.`);
} finally {
  await connection.end();
}
