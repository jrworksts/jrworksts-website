/**
 * Article Publish API Handler
 *
 * Secure REST endpoint for publishing new Insights articles programmatically.
 * Accepts a bearer token for authentication and creates a new article in the DB.
 *
 * Endpoint: POST /api/articles/publish
 * Auth:     Authorization: Bearer <ARTICLE_PUBLISH_TOKEN>
 *
 * Request body:
 *   title     string   required
 *   slug      string   required (will be sanitized)
 *   excerpt   string   required
 *   content   string | Section[]  required — raw string or pre-formatted section array
 *   category  string   required
 *   readTime  string   optional (e.g. "5 min read") — auto-calculated if omitted
 *   featured  boolean  optional (default false)
 *
 * Response:
 *   { ok: true, slug: string, url: string }
 *
 * Section types (for pre-formatted content arrays):
 *   { type: "paragraph" | "heading" | "subheading" | "callout", content: string }
 *   { type: "list", items: string[] }
 */

import type { Request, Response } from "express";
import { ENV } from "./runtime/env";
import { articlePublishConfigured, articlePublishToken, bearerToken, bearerTokenMatches } from "./integrations/scheduler";
import { insertInsightsArticle } from "./db";

interface Section {
  type: "paragraph" | "heading" | "subheading" | "callout" | "list";
  content?: string;
  items?: string[];
}

interface PublishPayload {
  title: string;
  slug: string;
  excerpt: string;
  content: string | Section[];
  category: string;
  readTime?: string;
  featured?: boolean;
}

/**
 * Convert a raw string into a Section[] array.
 * Splits on double newlines to create paragraphs.
 */
function contentToSections(content: string): Section[] {
  return content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0)
    .map((block) => ({ type: "paragraph" as const, content: block }));
}

/**
 * Estimate read time from a Section[] array.
 */
function estimateReadTime(sections: Section[]): string {
  const wordCount = sections.reduce((total, s) => {
    if (s.content) return total + s.content.split(/\s+/).length;
    if (s.items) return total + s.items.join(" ").split(/\s+/).length;
    return total;
  }, 0);
  return `${Math.max(3, Math.ceil(wordCount / 200))} min read`;
}

export async function articlePublishHandler(req: Request, res: Response) {
  try {
    // ── Auth: validate bearer token ──────────────────────────────────────────
    const token = bearerToken(req);

    if (!token) {
      return res.status(401).json({ error: "Missing Authorization header" });
    }

    const expectedToken = articlePublishToken();
    if (!articlePublishConfigured()) {
      return res.status(500).json({ error: "Server is not configured for article publishing" });
    }

    if (!bearerTokenMatches(token, expectedToken)) {
      return res.status(403).json({ error: "Invalid bearer token" });
    }

    // ── Validate required fields ─────────────────────────────────────────────
    const payload = (req.body ?? {}) as PublishPayload;

    const missing: string[] = [];
    if (typeof payload.title !== "string" || !payload.title.trim()) missing.push("title");
    if (typeof payload.slug !== "string" || !payload.slug.trim()) missing.push("slug");
    if (typeof payload.excerpt !== "string" || !payload.excerpt.trim()) missing.push("excerpt");
    if (!payload.content) missing.push("content");
    if (typeof payload.category !== "string" || !payload.category.trim()) missing.push("category");

    if (missing.length > 0) {
      return res.status(400).json({
        error: `Missing required fields: ${missing.join(", ")}`,
      });
    }

    // ── Sanitize slug ────────────────────────────────────────────────────────
    const slug = payload.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      return res.status(400).json({ error: "Slug is invalid after sanitization" });
    }

    // ── Normalize content to Section[] ──────────────────────────────────────
    let sections: Section[];
    if (typeof payload.content === "string") {
      sections = contentToSections(payload.content);
    } else if (Array.isArray(payload.content)) {
      sections = payload.content;
    } else {
      return res.status(400).json({ error: "content must be a string or Section array" });
    }

    if (sections.length === 0) {
      return res.status(400).json({ error: "content produced no sections" });
    }

    // ── Read time ────────────────────────────────────────────────────────────
    const readTime = payload.readTime ?? estimateReadTime(sections);

    // ── Insert into DB ───────────────────────────────────────────────────────
    await insertInsightsArticle({
      slug,
      title: payload.title,
      category: payload.category,
      excerpt: payload.excerpt,
      body: JSON.stringify(sections),
      readTime,
      featured: payload.featured ? 1 : 0,
    });

    // Owner updates for stored articles are consolidated in the weekly digest.

    // ── Return published URL ─────────────────────────────────────────────────
    const baseUrl = (ENV.canonicalOrigin || "http://localhost:3000").replace(/\/$/, "");
    const url = `${baseUrl}/insights/${slug}`;

    return res.status(201).json({ ok: true, slug, url });
  } catch (err: unknown) {
    const isDuplicateSlug =
      err instanceof Error && err.message.toLowerCase().includes("duplicate");

    if (isDuplicateSlug) {
      return res.status(409).json({ error: "An article with this slug already exists" });
    }

    const error = err instanceof Error ? err.message : String(err);
    console.error("[articlePublishHandler] Error:", error);
    return res.status(500).json({ error });
  }
}
