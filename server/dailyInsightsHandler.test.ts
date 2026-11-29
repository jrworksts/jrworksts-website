import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

vi.mock("./db", () => ({
  claimDailyInsightPublication: vi.fn(), getAllStoredInsightsArticles: vi.fn(),
  markDailyInsightPublication: vi.fn(), insertInsightsArticle: vi.fn(),
}));
vi.mock("./integrations/llm", () => ({
  invokeLLM: vi.fn(), listLLMModels: vi.fn(),
  insightsLLMModel: () => {
    const model = process.env.INSIGHTS_LLM_MODEL;
    if (!model) throw new Error("INSIGHTS_LLM_MODEL is not configured.");
    return model;
  },
}));

import { claimDailyInsightPublication, getAllStoredInsightsArticles, markDailyInsightPublication, insertInsightsArticle } from "./db";
import { invokeLLM, listLLMModels } from "./integrations/llm";
import { generateAndPublishDailyInsight, insightsBatchHandler } from "./dailyInsights";

function request(token?: string): Request {
  return { headers: token ? { authorization: `Bearer ${token}` } : {}, url: "/api/scheduled/insights-batch" } as Request;
}
function response() {
  const json = vi.fn();
  const status = vi.fn();
  const res = { json, status };
  status.mockReturnValue(res);
  return { res: res as unknown as Response, json, status };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "true");
  vi.stubEnv("SCHEDULER_TOKEN", "scheduler-secret");
  vi.stubEnv("ARTICLE_PUBLISH_TOKEN", "manual-secret");
  vi.stubEnv("INSIGHTS_LLM_MODEL", "configured-editor-model");
  vi.mocked(claimDailyInsightPublication).mockResolvedValue(true);
  vi.mocked(markDailyInsightPublication).mockResolvedValue(undefined);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

const now = new Date("2026-11-03T15:00:00Z");

describe("standalone Insights generation safeguards", () => {
  it.each([undefined, "wrong", "manual-secret"])("rejects non-scheduler token %s without external side effects", async token => {
    const { res, status, json } = response();
    await insightsBatchHandler(request(token), res);
    expect(status).toHaveBeenCalledWith(403);
    expect(json).toHaveBeenCalledWith({ error: "scheduler-only endpoint or content automation disabled" });
    expect(claimDailyInsightPublication).not.toHaveBeenCalled();
    expect(listLLMModels).not.toHaveBeenCalled();
    expect(invokeLLM).not.toHaveBeenCalled();
  });

  it("rejects even a valid scheduler token when content automation is disabled", async () => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "false");
    const { res, status } = response();
    await insightsBatchHandler(request("scheduler-secret"), res);
    expect(status).toHaveBeenCalledWith(403);
    await expect(generateAndPublishDailyInsight(now)).rejects.toThrow("Content automation is disabled");
    expect(claimDailyInsightPublication).not.toHaveBeenCalled();
  });

  it("fails missing model configuration before claiming or invoking a provider", async () => {
    vi.stubEnv("INSIGHTS_LLM_MODEL", "");
    await expect(generateAndPublishDailyInsight(now)).rejects.toThrow("INSIGHTS_LLM_MODEL");
    expect(claimDailyInsightPublication).not.toHaveBeenCalled();
    expect(listLLMModels).not.toHaveBeenCalled();
  });

  it("preserves daily idempotency without a second provider call", async () => {
    vi.mocked(claimDailyInsightPublication).mockResolvedValue(false);
    expect(await generateAndPublishDailyInsight(now)).toEqual({ businessDate: "2026-11-03", status: "already_published" });
    expect(listLLMModels).not.toHaveBeenCalled();
    expect(invokeLLM).not.toHaveBeenCalled();
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });

  it("retains future publication timestamps and the scheduled ledger after validated provider output", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    try {
      const publishAt = new Date("2026-11-04T15:00:00Z");
      const article = {
        title: "How Public Teams Can Plan a Useful Digital Information Path",
        category: "Digital Accessibility",
        excerpt: "A practical framework for public teams that need to connect user questions, accessible content, clear ownership, and a sustainable improvement sequence.",
        body: [
          ...["Start with public tasks", "Review information paths", "Assign content ownership", "Plan a useful handoff"].map(content => ({ type: "heading", content, items: [] })),
          { type: "list", content: "", items: ["Map reader questions.", "Review content barriers.", "Assign content owners."] },
          { type: "callout", content: "A useful planning framework connects the public task to staff ownership and practical review steps.", items: [] },
          { type: "paragraph", content: Array.from({ length: 60 }, () => "Public teams can map reader questions and review useful content with clear ownership before planning practical changes.").join(" "), items: [] },
        ],
      };
      vi.mocked(listLLMModels).mockResolvedValue({ object: "list", data: [{ id: "configured-editor-model" }] });
      vi.mocked(getAllStoredInsightsArticles).mockResolvedValue([]);
      vi.mocked(invokeLLM).mockResolvedValue({ id: "completion", created: 0, model: "configured-editor-model", choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(article) } }] });
      const result = await generateAndPublishDailyInsight(now, publishAt);
      expect(result).toEqual(expect.objectContaining({ businessDate: "2026-11-04", status: "scheduled", title: article.title }));
      expect(insertInsightsArticle).toHaveBeenCalledWith(expect.objectContaining({ publishedAt: publishAt, title: article.title, category: "Digital Accessibility" }));
      expect(markDailyInsightPublication).toHaveBeenCalledWith("2026-11-04", { status: "scheduled", articleSlug: result.slug, errorMessage: null });
    } finally { vi.useRealTimers(); }
  });

  it("uses the configured model and records malformed provider output as a failed claim", async () => {
    vi.mocked(listLLMModels).mockResolvedValue({ object: "list", data: [{ id: "configured-editor-model" }] });
    vi.mocked(getAllStoredInsightsArticles).mockResolvedValue([]);
    vi.mocked(invokeLLM).mockResolvedValue({ id: "completion", created: 0, model: "configured-editor-model", choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "invalid JSON" } }] });
    await expect(generateAndPublishDailyInsight(now)).rejects.toThrow();
    expect(invokeLLM).toHaveBeenCalledWith(expect.objectContaining({ model: "configured-editor-model", response_format: expect.objectContaining({ type: "json_schema" }) }));
    expect(vi.mocked(invokeLLM).mock.calls[0][0]).not.toHaveProperty("reasoning");
    expect(markDailyInsightPublication).toHaveBeenCalledWith("2026-11-03", expect.objectContaining({ status: "failed" }));
    expect(insertInsightsArticle).not.toHaveBeenCalled();
  });

  it("preserves fourteen daily claims and Central dates for an authenticated retry", async () => {
    vi.mocked(claimDailyInsightPublication).mockResolvedValue(false);
    vi.useFakeTimers();
    vi.setSystemTime(now);
    try {
      const { res, status, json } = response();
      await insightsBatchHandler(request("scheduler-secret"), res);
      expect(status).toHaveBeenCalledWith(200);
      expect(claimDailyInsightPublication).toHaveBeenCalledTimes(14);
      expect(claimDailyInsightPublication).toHaveBeenNthCalledWith(1, "2026-11-03");
      expect(claimDailyInsightPublication).toHaveBeenNthCalledWith(14, "2026-11-16");
      expect(json).toHaveBeenCalledWith(expect.objectContaining({ ok: true, startDate: "2026-11-03", scheduled: expect.arrayContaining([{ businessDate: "2026-11-16", status: "already_published" }]) }));
      expect(invokeLLM).not.toHaveBeenCalled();
    } finally { vi.useRealTimers(); }
  });
});
