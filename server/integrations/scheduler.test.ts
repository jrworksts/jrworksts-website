import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Request } from "express";
import { articlePublishConfigured, bearerToken, bearerTokenMatches, contentAutomationEnabled, verifySchedulerRequest } from "./scheduler";

const request = (header?: unknown) => ({ headers: header === undefined ? {} : { authorization: header } }) as Request;
beforeEach(() => {
  vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "true");
  vi.stubEnv("SCHEDULER_TOKEN", "scheduler-test-secret");
  vi.stubEnv("ARTICLE_PUBLISH_TOKEN", "article-test-secret");
});
afterEach(() => vi.unstubAllEnvs());

describe("standalone scheduler validator", () => {
  it.each([undefined, "", "false", "1", "yes"])("disables automation by default and for %s", value => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", value);
    expect(contentAutomationEnabled()).toBe(false);
    expect(verifySchedulerRequest(request("Bearer scheduler-test-secret"))).toBe(false);
  });

  it("accepts only an enabled valid scheduler bearer credential", () => {
    expect(verifySchedulerRequest(request("Bearer scheduler-test-secret"))).toBe(true);
    expect(verifySchedulerRequest(request("bearer scheduler-test-secret"))).toBe(true);
    expect(verifySchedulerRequest(request("Bearer article-test-secret"))).toBe(false);
  });

  it.each([undefined, "", "Basic scheduler-test-secret", "Bearer", "Bearer wrong", "Bearer scheduler-test-secret extra", ["Bearer scheduler-test-secret"]])("rejects malformed or missing header %j", header => {
    expect(verifySchedulerRequest(request(header))).toBe(false);
  });

  it("rejects missing scheduler configuration", () => {
    vi.stubEnv("SCHEDULER_TOKEN", "");
    expect(verifySchedulerRequest(request("Bearer scheduler-test-secret"))).toBe(false);
  });

  it("fails closed if scheduler and publishing credentials are reused", () => {
    vi.stubEnv("ARTICLE_PUBLISH_TOKEN", "scheduler-test-secret");
    expect(articlePublishConfigured()).toBe(false);
    expect(verifySchedulerRequest(request("Bearer scheduler-test-secret"))).toBe(false);
  });

  it("keeps explicit publishing configured with automation off", () => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "false");
    expect(articlePublishConfigured()).toBe(true);
    expect(verifySchedulerRequest(request("Bearer scheduler-test-secret"))).toBe(false);
  });

  it("compares arbitrary secret lengths safely, rejects blanks, and extracts only bearer tokens", () => {
    expect(bearerTokenMatches("a", "a")).toBe(true);
    expect(bearerTokenMatches("a", "long secret")).toBe(false);
    expect(bearerTokenMatches("", "")).toBe(false);
    expect(bearerToken(request("Bearer article-test-secret"))).toBe("article-test-secret");
    expect(bearerToken({} as Request)).toBe("");
  });

  it("uses the timing-safe crypto primitive rather than direct token equality", async () => {
    const { readFile } = await import("node:fs/promises");
    const source = await readFile(new URL("scheduler.ts", import.meta.url), "utf8");
    expect(source).toContain("timingSafeEqual(");
    expect(source).toContain('createHash("sha256")');
    expect(source).not.toMatch(/token\s*[!=]==?\s*expected/);
  });
});
