import { describe, expect, it } from "vitest";
import {
  getBundledInsightsArticleBySlug,
  getBundledInsightsArticles,
} from "./bundledInsights";

describe("bundled Insights articles", () => {
  const now = new Date("2026-11-29T12:00:00Z");

  it("serves all 13 snapshot articles newest-first with parseable bodies", () => {
    const articles = getBundledInsightsArticles(now);
    expect(articles).toHaveLength(13);
    expect(new Set(articles.map(a => a.slug)).size).toBe(13);
    for (let i = 1; i < articles.length; i++)
      expect(articles[i - 1].publishedAt.getTime()).toBeGreaterThanOrEqual(
        articles[i].publishedAt.getTime()
      );
    for (const article of articles)
      expect(Array.isArray(JSON.parse(article.body))).toBe(true);
  });

  it("keeps articles hidden before their publish time", () => {
    const earlier = new Date("2026-11-20T00:00:00Z");
    const visible = getBundledInsightsArticles(earlier);
    expect(visible.length).toBeLessThan(13);
    expect(visible.every(a => a.publishedAt <= earlier)).toBe(true);
    expect(
      getBundledInsightsArticleBySlug(
        "audience-research-for-public-programs-what-to-learn-before-planning-outreach",
        earlier
      )
    ).toBeUndefined();
  });

  it("finds a live article by slug", () => {
    const article = getBundledInsightsArticleBySlug(
      "how-i-used-ai-to-help-my-friend-beat-the-system",
      now
    );
    expect(article?.featured).toBe(1);
    expect(article?.title).toBeTruthy();
  });
});
