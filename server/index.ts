import "dotenv/config";
import express from "express";
import { createServer, type Server } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "./routers";
import { createContext } from "./runtime/context";
import { proxyTrustSetting } from "./runtime/env";
import { setupSsr } from "./runtime/ssr";
import { sitemapHandler } from "./sitemap";
import { articlePublishHandler } from "./articlePublishHandler";
import { publishArticleHandler } from "./scheduledArticle";
import { insightsBatchHandler } from "./dailyInsights";
import { weeklyInsightsDigestHandler } from "./insightsWeeklyDigest";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

export async function createApp(): Promise<{
  app: express.Express;
  server: Server;
}> {
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  app.set("trust proxy", proxyTrustSetting());
  // Staging/preview hosts must not be indexed as duplicates of the public domain.
  const noIndex = process.env.SITE_NOINDEX?.trim().toLowerCase() === "true";
  app.use((req, res, next) => {
    res
      .set("X-Content-Type-Options", "nosniff")
      .set("Referrer-Policy", "strict-origin-when-cross-origin");
    if (noIndex) res.set("X-Robots-Tag", "noindex, nofollow");
    if (req.path === "/api" || req.path.startsWith("/api/"))
      res.set("Cache-Control", "no-store");
    next();
  });
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));
  app.get("/api/health", (_req, res) =>
    res.set("Cache-Control", "no-store").json({ ok: true })
  );
  app.get("/sitemap.xml", sitemapHandler);
  // Each write handler enforces its own configured bearer-token authentication and feature gate.
  // No scheduler runs on server startup, and archived outreach endpoints are deliberately not mounted.
  app.post("/api/articles/publish", articlePublishHandler);
  app.post("/api/scheduled/publish-article", publishArticleHandler);
  app.post("/api/scheduled/insights-batch", insightsBatchHandler);
  app.post(
    "/api/scheduled/insights-weekly-digest",
    weeklyInsightsDigestHandler
  );
  app.use(
    "/api/trpc",
    createExpressMiddleware({ router: appRouter, createContext })
  );
  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));
  await setupSsr(app, server, { projectRoot });
  app.use((_req, res) => res.status(404).type("text").send("Not found"));
  app.use(
    (
      error: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (res.headersSent) return next(error);
      const status =
        typeof error === "object" && error !== null && "status" in error
          ? Number(error.status)
          : 500;
      const safeStatus = status >= 400 && status <= 599 ? status : 500;
      if (safeStatus >= 500) console.error("[server] Request failed:", error);
      res.status(safeStatus).set("Cache-Control", "no-store");
      const message =
        safeStatus === 413
          ? "Request body too large"
          : safeStatus === 400
            ? "Invalid request"
            : "Internal server error";
      if (req.path.startsWith("/api/")) res.json({ error: message });
      else res.type("text").send(message);
    }
  );
  return { app, server };
}

export async function startServer() {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535)
    throw new Error("PORT must be an integer between 0 and 65535");
  const { server } = await createApp();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, process.env.HOST || "0.0.0.0", () => {
      server.removeListener("error", reject);
      resolve();
    });
  });
  const address = server.address();
  console.log(
    `Portable server listening on port ${typeof address === "object" && address ? address.port : port}`
  );
  return server;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  startServer().catch(error => {
    console.error("[server] Startup failed:", error);
    process.exitCode = 1;
  });
}
