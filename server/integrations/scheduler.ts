import { createHash, timingSafeEqual } from "node:crypto";
import type { Request } from "express";

type HeaderRequest = Pick<Request, "headers">;

/** Only an explicit true enables content automation; unset and all other values fail closed. */
export function contentAutomationEnabled(): boolean {
  return process.env.ENABLE_CONTENT_AUTOMATION?.trim().toLowerCase() === "true";
}

export function bearerToken(req: HeaderRequest): string {
  const header = req.headers?.authorization;
  if (typeof header !== "string") return "";
  return /^Bearer[ \t]+([^\s]+)[ \t]*$/i.exec(header)?.[1] ?? "";
}

/** Hash both secrets to equal-length buffers before the timing-safe comparison. */
export function bearerTokenMatches(token: string, expected: string): boolean {
  if (!token || !expected) return false;
  return timingSafeEqual(
    createHash("sha256").update(token).digest(),
    createHash("sha256").update(expected).digest(),
  );
}

/** Scheduler credentials never grant explicit/manual publishing permissions. */
export function verifySchedulerRequest(req: HeaderRequest): boolean {
  if (!contentAutomationEnabled()) return false;
  const expected = process.env.SCHEDULER_TOKEN?.trim() ?? "";
  const publishToken = process.env.ARTICLE_PUBLISH_TOKEN?.trim() ?? "";
  if (expected && publishToken && bearerTokenMatches(expected, publishToken)) return false;
  return bearerTokenMatches(bearerToken(req), expected);
}

/** Manual publishing is independent of ENABLE_CONTENT_AUTOMATION. */
export function articlePublishToken(): string {
  return process.env.ARTICLE_PUBLISH_TOKEN?.trim() ?? "";
}

export function articlePublishConfigured(): boolean {
  const expected = articlePublishToken();
  const schedulerToken = process.env.SCHEDULER_TOKEN?.trim() ?? "";
  return Boolean(expected) && !bearerTokenMatches(expected, schedulerToken);
}
