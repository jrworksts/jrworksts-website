import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AddressInfo } from "node:net";

vi.mock("./runtime/ssr", () => ({
  setupSsr: vi.fn(async (app: import("express").Express) => {
    app.get("/preview-test-route", (_req, res) => {
      res.type("html").send("<!doctype html><title>Preview test</title>");
    });
  }),
}));

import { createApp } from "./index";

beforeEach(() => {
  vi.stubEnv("TRUST_PROXY", "false");
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "false");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("opt-in staging non-indexing header", () => {
  it.each([
    ["true", "noindex, nofollow"],
    [" TRUE ", "noindex, nofollow"],
    [undefined, null],
    ["false", null],
    ["1", null],
  ] as const)("SITE_NOINDEX=%s", async (setting, expectedHeader) => {
    vi.stubEnv("SITE_NOINDEX", setting);
    const { server } = await createApp();
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        server.removeListener("error", reject);
        resolve();
      });
    });
    const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    try {
      for (const [route, status] of [
        ["/api/health", 200],
        ["/api/missing-preview-route", 404],
        ["/preview-test-route", 200],
      ] as const) {
        const response = await fetch(`${origin}${route}`);
        expect(response.status).toBe(status);
        expect(response.headers.get("x-robots-tag")).toBe(expectedHeader);
        expect(response.headers.get("x-content-type-options")).toBe("nosniff");
        await response.text();
      }
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close(error => (error ? reject(error) : resolve()));
        server.closeAllConnections();
      });
    }
  });
});
