import express, { type Express, type Request, type Response } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Server } from "node:http";
import superjson from "superjson";
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "../../shared/seo";
import type { HeadMeta, SsrPrefetch } from "../../client/src/ssr/prefetch";
import { buildSsrPrefetch } from "./ssrCaller";

export type RenderResult = {
  html: string;
  head: HeadMeta;
  dehydratedState: unknown;
};
export type Render = (
  url: string,
  prefetch: SsrPrefetch
) => Promise<RenderResult>;
export type SsrOptions = {
  projectRoot: string;
  buildDirectory?: string;
  production?: boolean;
  prefetch?: (req: Request, res: Response) => Promise<SsrPrefetch>;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
const clampText = (value: string, max: number) => {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) return normalized;
  const cut = normalized.lastIndexOf(" ", max);
  return (
    (cut > max * 0.6 ? normalized.slice(0, cut) : normalized.slice(0, max)) +
    "…"
  );
};
function canonicalOrigin() {
  const url = new URL(process.env.CANONICAL_ORIGIN || SITE_URL);
  if (
    !/^https?:$/.test(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error(
      "CANONICAL_ORIGIN must be an HTTP(S) origin without a path"
    );
  return url.origin;
}
function absoluteUrl(value: string | undefined, origin: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value, origin);
    return /^https?:$/.test(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function buildHeadTags(head: HeadMeta): string {
  const origin = canonicalOrigin();
  const siteName = process.env.SITE_NAME || SITE_NAME;
  const title = escapeHtml(clampText(head.title || siteName, 70));
  const description = escapeHtml(
    clampText(
      (head.description || SITE_DESCRIPTION).replace(/[#*_`~]+/g, ""),
      200
    )
  );
  const canonical =
    head.canonicalPath?.startsWith("/") && !head.canonicalPath.startsWith("//")
      ? `${origin}${head.canonicalPath}`
      : undefined;
  const image = absoluteUrl(head.ogImage ?? DEFAULT_OG_IMAGE, origin);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:type" content="${head.ogType === "article" ? "article" : "website"}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteName)}" />`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
  ];
  if (canonical)
    tags.push(
      `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
      `<link rel="canonical" href="${escapeHtml(canonical)}" />`
    );
  if (image)
    tags.push(
      `<meta property="og:image" content="${escapeHtml(image)}" />`,
      `<meta name="twitter:image" content="${escapeHtml(image)}" />`
    );
  if (head.ogType === "article") {
    if (head.publishedTime)
      tags.push(
        `<meta property="article:published_time" content="${escapeHtml(head.publishedTime)}" />`
      );
    if (head.modifiedTime)
      tags.push(
        `<meta property="article:modified_time" content="${escapeHtml(head.modifiedTime)}" />`
      );
    tags.push('<meta property="article:author" content="Jeremy Wells" />');
  }
  if (canonical && !head.noindex && !head.notFound) {
    const structuredData =
      head.ogType === "article"
        ? {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: head.title.replace(` | ${siteName}`, ""),
            description: head.description,
            mainEntityOfPage: canonical,
            url: canonical,
            datePublished: head.publishedTime,
            dateModified: head.modifiedTime ?? head.publishedTime,
            author: {
              "@type": "Person",
              name: "Jeremy Wells",
              url: `${origin}/about`,
            },
            publisher: {
              "@type": "Organization",
              name: siteName,
              url: origin,
              logo: {
                "@type": "ImageObject",
                url: `${origin}/assets/jrworks-logo_56c8c8cb.png`,
              },
            },
            image,
          }
        : [
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: siteName,
              alternateName: "JRWorks TS",
              url: origin,
              logo: `${origin}/assets/jrworks-logo_56c8c8cb.png`,
              description: SITE_DESCRIPTION,
            },
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: siteName,
              url: origin,
            },
          ];
    tags.push(
      `<script type="application/ld+json">${safeJson(structuredData)}</script>`
    );
  }
  if (head.noindex || head.notFound)
    tags.push('<meta name="robots" content="noindex, follow" />');
  return tags.join("\n");
}
function safeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
export function composeHtml(template: string, rendered: RenderResult) {
  if (
    !template.includes("<!--app-head-->") ||
    !template.includes("<!--app-html-->") ||
    !template.includes("</body>")
  )
    throw new Error("SSR template is missing its render placeholders");
  const serialized = safeJson(superjson.serialize(rendered.dehydratedState));
  return template
    .replace("<!--app-head-->", () => buildHeadTags(rendered.head))
    .replace("<!--app-html-->", () => rendered.html)
    .replace(
      "</body>",
      () => `<script>window.__RQ_STATE__ = ${serialized}</script></body>`
    );
}
export function canonicalRedirect(url: string): string | undefined {
  const queryIndex = url.indexOf("?");
  const requestPath = queryIndex === -1 ? url : url.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : url.slice(queryIndex);
  if (requestPath === "/index.html") return "/" + query;
  const normalized =
    requestPath
      .replace(/\\/g, "/")
      .replace(/^\/{2,}/, "/")
      .replace(/\/+$/, "") || "/";
  const legacyTargets: Record<string, string> = {
    "/solutions": "/capabilities",
    "/industries": "/who-we-serve",
    "/case-studies": "/past-performance",
    "/higher-education-programs": "/higher-education",
  };
  const target =
    legacyTargets[normalized] ??
    (normalized.startsWith("/case-studies/")
      ? "/past-performance"
      : normalized);
  if (target !== requestPath) return target + query;
  return undefined;
}
function sendRendered(res: Response, template: string, rendered: RenderResult) {
  res
    .status(rendered.head.notFound ? 404 : 200)
    .set("Cache-Control", "no-store")
    .type("html")
    .send(composeHtml(template, rendered));
}

/** Mount after API routes; never turn a failed render into a successful empty SPA shell. */
export async function setupSsr(
  app: Express,
  server: Server,
  options: SsrOptions
) {
  canonicalOrigin();
  const prefetch = options.prefetch ?? buildSsrPrefetch;
  app.get("*", (req, res, next) => {
    const target = canonicalRedirect(req.originalUrl);
    if (target) return res.redirect(301, target);
    next();
  });
  if (options.production ?? process.env.NODE_ENV === "production") {
    const buildDirectory =
      options.buildDirectory ?? path.join(options.projectRoot, "dist");
    const publicPath = path.join(buildDirectory, "public");
    const entryPath = path.join(
      buildDirectory,
      "server-ssr",
      "entry-server.js"
    );
    const template = await fs.readFile(
      path.join(publicPath, "index.html"),
      "utf8"
    );
    const { render } = (await import(pathToFileURL(entryPath).href)) as {
      render: Render;
    };
    if (typeof render !== "function")
      throw new Error("Production SSR entry does not export render");
    app.use(
      express.static(publicPath, {
        index: false,
        redirect: false,
        dotfiles: "ignore",
      })
    );
    app.get("*", async (req, res, next) => {
      try {
        sendRendered(
          res,
          template,
          await render(req.originalUrl, await prefetch(req, res))
        );
      } catch (error) {
        next(error);
      }
    });
    return;
  }
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    configFile: path.join(options.projectRoot, "vite.config.ts"),
    server: { middlewareMode: true, hmr: { server } },
    appType: "custom",
  });
  server.once("close", () => {
    void vite.close();
  });
  app.use(vite.middlewares);
  app.get("*", async (req, res, next) => {
    try {
      let template = await fs.readFile(
        path.join(options.projectRoot, "client", "index.html"),
        "utf8"
      );
      template = await vite.transformIndexHtml(req.originalUrl, template);
      template = template.replace(
        "</head>",
        '<link rel="stylesheet" href="/src/index.css?direct" data-ssr-dev-css></head>'
      );
      const { render } = (await vite.ssrLoadModule(
        "/src/entry-server.tsx"
      )) as { render: Render };
      sendRendered(
        res,
        template,
        await render(req.originalUrl, await prefetch(req, res))
      );
    } catch (error) {
      if (error instanceof Error) vite.ssrFixStacktrace(error);
      next(error);
    }
  });
}
