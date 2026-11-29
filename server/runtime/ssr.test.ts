import { afterEach, describe, expect, it, vi } from "vitest";
import express from "express";
import { createServer } from "node:http";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import superjson from "superjson";
import { QueryClient } from "@tanstack/react-query";
vi.mock("./ssrCaller", () => ({ buildSsrPrefetch: vi.fn() }));
import { buildHeadTags, canonicalRedirect, composeHtml, setupSsr } from "./ssr";
import { prefetchForPath } from "../../client/src/ssr/prefetch";

const template =
  '<html><head><!--app-head--></head><body><div id="root"><!--app-html--></div></body></html>';
const originalOrigin = process.env.CANONICAL_ORIGIN;
afterEach(() => {
  if (originalOrigin === undefined) delete process.env.CANONICAL_ORIGIN;
  else process.env.CANONICAL_ORIGIN = originalOrigin;
});

describe("portable SSR", () => {
  it.each([
    ["/index.html", "/"],
    ["/solutions?source=test", "/capabilities?source=test"],
    ["/industries/", "/who-we-serve"],
    ["/case-studies/project?x=1", "/past-performance?x=1"],
    ["/higher-education-programs", "/higher-education"],
    ["/about///?x=1", "/about?x=1"],
    ["//evil.test/", "/evil.test"],
    ["/\\evil.test/", "/evil.test"],
    ["/capabilities", undefined],
  ])("canonicalizes %s safely", (url, target) => {
    expect(canonicalRedirect(url)).toBe(target);
  });
  it("renders canonical metadata, article structured data, dates and social cards", () => {
    process.env.CANONICAL_ORIGIN = "https://portable.example.test";
    const head = buildHeadTags({
      title: 'Article </script><script>alert("x")</script>',
      description: 'Description "quoted"',
      canonicalPath: "/insights/example",
      ogType: "article",
      publishedTime: "2026-01-01T00:00:00.000Z",
      ogImage: "/card.png",
    });
    expect(head).toContain(
      '<link rel="canonical" href="https://portable.example.test/insights/example"'
    );
    expect(head).toContain('property="article:published_time"');
    expect(head).toContain('content="https://portable.example.test/card.png"');
    expect(head).toContain('"@type":"Article"');
    expect(head).not.toContain("<script>alert");
    expect(head).toContain("\\u003c/script>");
  });
  it("does not canonicalize to external URLs and noindexes missing/private pages", () => {
    const tags = buildHeadTags({
      title: "Admin",
      description: "Private",
      canonicalPath: "//evil.test",
      noindex: true,
    });
    expect(tags).toContain('name="robots" content="noindex, follow"');
    expect(tags).not.toContain('rel="canonical"');
    expect(tags).not.toContain("application/ld+json");
  });
  it("includes actual app HTML and safe SuperJSON hydration with dates", () => {
    const state = {
      value: "</script><script>alert(1)</script>",
      publishedAt: new Date("2026-01-01T00:00:00Z"),
    };
    const html = composeHtml(template, {
      html: "<h1>Server-rendered page</h1>",
      head: {
        title: "Page",
        description: "Page description",
        canonicalPath: "/about",
      },
      dehydratedState: state,
    });
    expect(html).toContain(
      '<div id="root"><h1>Server-rendered page</h1></div>'
    );
    expect(html).not.toContain("<!--app-");
    expect(html).not.toContain("<script>alert(1)</script>");
    const json = html.match(/window\.__RQ_STATE__ = (.+?)<\/script>/)?.[1];
    expect(superjson.deserialize(JSON.parse(json!))).toEqual(state);
  });
  it("rejects a shell missing SSR placeholders", () => {
    expect(() =>
      composeHtml("<html></html>", {
        html: "",
        head: { title: "Page", description: "" },
        dehydratedState: {},
      })
    ).toThrow("placeholders");
  });
  it("prefetches dynamic article metadata/data and marks admin/login noindex", async () => {
    const queryClient = new QueryClient();
    const publishedAt = new Date("2026-01-01T00:00:00Z");
    const prefetch = {
      insightsList: vi.fn().mockResolvedValue([]),
      insightBySlug: vi
        .fn()
        .mockResolvedValue({
          slug: "portable-dynamic",
          title: "Portable Dynamic Article",
          excerpt: "Dynamic excerpt",
          category: "Digital Accessibility",
          publishedAt,
          body: [],
        }),
    };
    const head = await prefetchForPath(
      "/insights/portable-dynamic",
      queryClient,
      prefetch
    );
    expect(head).toMatchObject({
      canonicalPath: "/insights/portable-dynamic",
      ogType: "article",
      publishedTime: publishedAt.toISOString(),
      noindex: false,
    });
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1);
    expect(
      await prefetchForPath("/admin/login", new QueryClient(), prefetch)
    ).toMatchObject({ noindex: true });
    expect(
      await prefetchForPath("/does-not-exist", new QueryClient(), prefetch)
    ).toMatchObject({ notFound: true });
  });
  it("production serves rendered pages, real 404s, redirects and 500 on render failure", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "portable-ssr-test-"));
    const app = express();
    const server = createServer(app);
    try {
      await mkdir(path.join(dir, "public"));
      await mkdir(path.join(dir, "server-ssr"));
      await writeFile(path.join(dir, "public", "index.html"), template);
      await writeFile(
        path.join(dir, "server-ssr", "entry-server.js"),
        'exports.render = async (url) => { if (url === "/fail") throw new Error("render failed"); return { html: "<h1>Rendered " + url + "</h1>", head: { title: "Rendered", description: "test", canonicalPath: url, notFound: url === "/missing" }, dehydratedState: { queries: [] } }; };'
      );
      await setupSsr(app, server, {
        projectRoot: dir,
        buildDirectory: dir,
        production: true,
        prefetch: async () => ({
          insightsList: async () => [],
          insightBySlug: async () => null,
        }),
      });
      app.use(
        (
          _error: unknown,
          _req: express.Request,
          res: express.Response,
          _next: express.NextFunction
        ) => res.status(500).send("Render failed")
      );
      await new Promise<void>(resolve =>
        server.listen(0, "127.0.0.1", resolve)
      );
      const address = server.address() as { port: number };
      const base = `http://127.0.0.1:${address.port}`;
      const ok = await fetch(base + "/about");
      expect(ok.status).toBe(200);
      expect(ok.headers.get("cache-control")).toBe("no-store");
      expect(await ok.text()).toContain("<h1>Rendered /about</h1>");
      expect((await fetch(base + "/missing")).status).toBe(404);
      expect((await fetch(base + "/fail")).status).toBe(500);
      const redirect = await fetch(base + "/solutions?source=test", {
        redirect: "manual",
      });
      expect(redirect.status).toBe(301);
      expect(redirect.headers.get("location")).toBe(
        "/capabilities?source=test"
      );
    } finally {
      if (server.listening)
        await new Promise<void>((resolve, reject) =>
          server.close(error => (error ? reject(error) : resolve()))
        );
      await rm(dir, { recursive: true, force: true });
    }
  });
});
