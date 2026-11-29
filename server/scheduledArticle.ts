/**
 * Scheduled Article Handler
 *
 * Called by an explicitly configured external scheduler. Its worker writes an Insights article
 * and POSTs it here as JSON. This handler validates, stores it in the DB,
 * and leaves owner updates to the consolidated weekly Insights digest.
 *
 * Endpoint: POST /api/scheduled/publish-article
 * Auth: SCHEDULER_TOKEN bearer token and ENABLE_CONTENT_AUTOMATION=true
 */

import type { Request, Response } from "express";
import { verifySchedulerRequest } from "./integrations/scheduler";
import { insertInsightsArticle } from "./db";

interface ArticlePayload {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: unknown[]; // Section[] from articles.ts shape
  readTime?: string;
  featured?: boolean;
}

export async function publishArticleHandler(req: Request, res: Response) {
  if (!verifySchedulerRequest(req)) {
    return res.status(403).json({ error: "scheduler-only endpoint or content automation disabled" });
  }
  try {
    const payload = (req.body ?? {}) as ArticlePayload;

    // Basic validation
    if (![payload.slug, payload.title, payload.category, payload.excerpt].every(value => typeof value === "string" && value.trim()) || !Array.isArray(payload.body) || !payload.body.length) {
      return res.status(400).json({
        error: "Missing required fields: slug, title, category, excerpt, body",
      });
    }

    // Sanitize slug: lowercase, alphanumeric + hyphens only
    const slug = payload.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) return res.status(400).json({ error: "Slug is invalid after sanitization" });

    // Estimate read time if not provided
    const wordCount = payload.body
      .map((s: unknown) => {
        const section = s as { content?: string; items?: string[] };
        if (section.content) return section.content.split(" ").length;
        if (section.items) return section.items.join(" ").split(" ").length;
        return 0;
      })
      .reduce((a, b) => a + b, 0);
    const readTime = payload.readTime ?? `${Math.max(3, Math.ceil(wordCount / 200))} min read`;

    await insertInsightsArticle({
      slug,
      title: payload.title,
      category: payload.category,
      excerpt: payload.excerpt,
      body: JSON.stringify(payload.body),
      readTime,
      featured: payload.featured ? 1 : 0,
    });

    // Stored articles are included in the weekly digest, not individual alerts.

    return res.json({ ok: true, slug });
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : String(err);
    console.error("[publishArticleHandler] Error:", error);
    return res.status(500).json({
      error,
      context: { url: req.url },
      timestamp: new Date().toISOString(),
    });
  }
}
