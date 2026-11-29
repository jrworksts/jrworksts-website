/**
 * Tests for POST /api/articles/publish
 *
 * Tests the handler logic directly (not via HTTP) to avoid needing
 * a live DB or server. DB and notification calls are mocked.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { Request, Response } from "express";

// ── Mock DB and notification ──────────────────────────────────────────────────
vi.mock("./db", () => ({
  insertInsightsArticle: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./runtime/env", () => ({ ENV: { canonicalOrigin: "http://localhost:3000", isProduction: false } }));

import { articlePublishHandler } from "./articlePublishHandler";
import { insertInsightsArticle } from "./db";

// ── Helper to build mock req/res ──────────────────────────────────────────────
function makeReqRes(
  body: Record<string, unknown>,
  token?: string
): { req: Partial<Request>; res: Partial<Response>; json: ReturnType<typeof vi.fn>; status: ReturnType<typeof vi.fn> } {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const res = { status, json } as unknown as Partial<Response>;
  const req = {
    body,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  } as unknown as Partial<Request>;
  return { req, res, json, status };
}

const validPayload = {
  title: "Test Article",
  slug: "test-article",
  excerpt: "A short excerpt.",
  content: "First paragraph.\n\nSecond paragraph.",
  category: "AI",
};

describe("articlePublishHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("ARTICLE_PUBLISH_TOKEN", "test-secret-token");
    vi.stubEnv("SCHEDULER_TOKEN", "scheduler-only-token");
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "false");
  });

  afterEach(() => vi.unstubAllEnvs());

  it("rejects the scheduler token even when scheduler automation is enabled", async () => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "true");
    const { req, res, status } = makeReqRes(validPayload, "scheduler-only-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(403);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });

  it("fails closed when no article token is configured", async () => {
    vi.stubEnv("ARTICLE_PUBLISH_TOKEN", "");
    const { req, res, status } = makeReqRes(validPayload, "test-secret-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(500);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });

  it("fails closed when scheduler and article credentials are reused", async () => {
    vi.stubEnv("SCHEDULER_TOKEN", "test-secret-token");
    const { req, res, status } = makeReqRes(validPayload, "test-secret-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(500);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });

  it("returns 400 for non-string required fields without a database write", async () => {
    const { req, res, status } = makeReqRes({ ...validPayload, slug: 42 }, "test-secret-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(400);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });

  it("returns 400 for an empty sanitized slug", async () => {
    const { req, res, status } = makeReqRes({ ...validPayload, slug: "!!!" }, "test-secret-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(400);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });

  it("returns 401 when no Authorization header is provided", async () => {
    const { req, res, status } = makeReqRes(validPayload);
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(401);
  });

  it("returns 403 when the bearer token is wrong", async () => {
    const { req, res, status } = makeReqRes(validPayload, "wrong-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(403);
  });

  it("returns 400 when required fields are missing", async () => {
    const { req, res, status } = makeReqRes({ title: "Only title" }, "test-secret-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(status).toHaveBeenCalledWith(400);
  });

  it("returns 201 and the published URL on success with string content", async () => {
    const { req, res, json } = makeReqRes(validPayload, "test-secret-token");
    await articlePublishHandler(req as Request, res as Response);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        ok: true,
        slug: "test-article",
        url: expect.stringContaining("/insights/test-article"),
      })
    );
  });

  it("sanitizes the slug correctly", async () => {
    const { req, res, json } = makeReqRes(
      { ...validPayload, slug: "My Article Title!! 2026" },
      "test-secret-token"
    );
    await articlePublishHandler(req as Request, res as Response);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ slug: "my-article-title-2026" })
    );
  });

  it("accepts a pre-formatted Section array as content", async () => {
    const { req, res, json } = makeReqRes(
      {
        ...validPayload,
        content: [
          { type: "heading", content: "Main Heading" },
          { type: "paragraph", content: "Body text here." },
        ],
      },
      "test-secret-token"
    );
    await articlePublishHandler(req as Request, res as Response);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ ok: true }));
    expect(insertInsightsArticle).toHaveBeenCalledWith(
      expect.objectContaining({
        body: expect.stringContaining("heading"),
      })
    );
  });

  it("uses the provided readTime when supplied", async () => {
    const { req, res } = makeReqRes(
      { ...validPayload, readTime: "7 min read" },
      "test-secret-token"
    );
    await articlePublishHandler(req as Request, res as Response);
    expect(insertInsightsArticle).toHaveBeenCalledWith(
      expect.objectContaining({ readTime: "7 min read" })
    );
  });
});
