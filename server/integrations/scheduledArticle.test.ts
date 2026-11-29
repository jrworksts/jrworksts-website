import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
vi.mock("../db", () => ({ insertInsightsArticle: vi.fn() }));
import { insertInsightsArticle } from "../db";
import { publishArticleHandler } from "../scheduledArticle";

const payload = { slug: "Scheduled Article", title: "Scheduled title", category: "Digital Accessibility", excerpt: "Test excerpt", body: [{ type: "paragraph", content: "Test body" }] };
function request(token?: string, body: unknown = payload): Request { return { headers: token ? { authorization: `Bearer ${token}` } : {}, body } as Request; }
function response() {
  const json = vi.fn(); const status = vi.fn(); const res = { json, status }; status.mockReturnValue(res);
  return { res: res as unknown as Response, json, status };
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "true");
  vi.stubEnv("SCHEDULER_TOKEN", "scheduler-secret");
  vi.stubEnv("ARTICLE_PUBLISH_TOKEN", "manual-secret");
});
afterEach(() => vi.unstubAllEnvs());

describe("scheduled article standalone authorization", () => {
  it.each([undefined, "wrong-secret", "manual-secret"])("rejects credential %s without writes", async token => {
    const { res, status } = response();
    await publishArticleHandler(request(token), res);
    expect(status).toHaveBeenCalledWith(403);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });
  it("rejects valid scheduler credentials when automation is off", async () => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "false");
    const { res, status } = response();
    await publishArticleHandler(request("scheduler-secret"), res);
    expect(status).toHaveBeenCalledWith(403);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });
  it("retains authenticated scheduled publication API without individual alerts", async () => {
    const { res, json } = response();
    await publishArticleHandler(request("scheduler-secret"), res);
    expect(json).toHaveBeenCalledWith({ ok: true, slug: "scheduled-article" });
    expect(insertInsightsArticle).toHaveBeenCalledWith(expect.objectContaining({ slug: "scheduled-article", title: "Scheduled title", body: JSON.stringify(payload.body), readTime: "3 min read", featured: 0 }));
  });
  it.each([undefined, {}, { ...payload, slug: "!!!" }, { ...payload, body: [] }, { ...payload, slug: 42 }])("rejects malformed payload %j without writes", async body => {
    const { res, status } = response();
    const req = request("scheduler-secret"); req.body = body;
    await publishArticleHandler(req, res);
    expect(status).toHaveBeenCalledWith(400);
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });
});
