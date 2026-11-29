import { afterEach, describe, expect, it, vi } from "vitest";
import { notifyOperationalEvent } from "./notifications";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("log-only operational notification adapter", () => {
  it("logs only a sanitized title and never contacts an external service", async () => {
    vi.stubEnv("OPERATIONAL_NOTIFICATIONS", "log");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await notifyOperationalEvent({ title: "Issue\nnew line", content: "private provider key and error body" })).toBe(true);
    expect(warn).toHaveBeenCalledWith("[operations]", "Issue new line");
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("supports disabled output", async () => {
    vi.stubEnv("OPERATIONAL_NOTIFICATIONS", "disabled");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await notifyOperationalEvent({ title: "Issue", content: "details" })).toBe(false);
    expect(warn).not.toHaveBeenCalled();
  });
});
