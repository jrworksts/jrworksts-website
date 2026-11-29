import { describe, expect, it } from "vitest";
import { buildSitemapXml } from "./sitemap";

describe("dynamic sitemap", () => {
  it("includes current public pages and focused database Insights articles", () => {
    const sitemap = buildSitemapXml([
      {
        slug: "website-accessibility-review-for-public-agencies",
        category: "Digital Accessibility",
        publishedAt: new Date("2026-10-31T14:00:00Z"),
      },
      {
        slug: "legacy-commercial-ai-tactics",
        category: "AI",
        publishedAt: new Date("2026-10-31T14:00:00Z"),
      },
    ]);
    expect(sitemap).toContain("https://jrworksts.com/accessibility");
    expect(sitemap).toContain("https://jrworksts.com/capability-statements");
    expect(sitemap).toContain("https://jrworksts.com/capability-statements/communications");
    expect(sitemap).toContain("https://jrworksts.com/capability-statements/accessibility");
    expect(sitemap).toContain("https://jrworksts.com/capability-statements/place");
    expect(sitemap).toContain("https://jrworksts.com/public-agencies");
    expect(sitemap).toContain("https://jrworksts.com/higher-education");
    expect(sitemap).toContain("https://jrworksts.com/government-teaming");
    expect(sitemap).toContain("website-accessibility-review-for-public-agencies");
    expect(sitemap).not.toContain("legacy-commercial-ai-tactics");
    expect(sitemap).toContain("<lastmod>2026-10-31</lastmod>");
  });
});
