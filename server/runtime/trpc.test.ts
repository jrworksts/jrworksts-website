import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { TrpcContext } from "./context";
import { ENV } from "./env";
import { hashPassword, makeAdminUser } from "./auth";
import { createContext } from "./context";
import { COOKIE_NAME } from "../../shared/const";

const mocks = vi.hoisted(() => ({ listAssessments: vi.fn(), notify: vi.fn() }));
vi.mock("../db", () => ({
  getAllInsightsArticles: vi.fn().mockResolvedValue([]),
  getInsightsArticleBySlug: vi.fn().mockResolvedValue(null),
  insertBottleneckAssessment: vi.fn(),
  getAllBottleneckAssessments: mocks.listAssessments,
  getOutreachDashboardData: vi.fn(),
  insertContactInquiry: vi.fn(),
  insertTradeInquiry: vi.fn(),
}));
vi.mock("../emailHelper", () => ({
  safeHttpUrl: vi.fn(),
  sendSubmissionNotificationEmail: mocks.notify,
}));
import { appRouter } from "../routers";

const original = { ...ENV };
let passwordHash: string;
function context(
  ip: string,
  headers: Record<string, string> = {}
): TrpcContext {
  return {
    user: null,
    req: {
      ip,
      protocol: "https",
      headers,
      get: (name: string) => headers[name.toLowerCase()],
    } as unknown as TrpcContext["req"],
    res: {
      cookie: vi.fn(),
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}
beforeAll(async () => {
  passwordHash = await hashPassword("test-login-password");
});
beforeEach(() => {
  Object.assign(ENV, {
    sessionSecret: "test-only-secret-abcdefghijklmnopqrstuvwxyz0123456789",
    adminEmail: "admin@example.test",
    adminPasswordHash: passwordHash,
    canonicalOrigin: "https://example.test",
  });
  vi.clearAllMocks();
});
afterEach(() => Object.assign(ENV, original));

describe("portable tRPC access control", () => {
  it("allows a configured same-origin password login and resolves its signed cookie context", async () => {
    const ctx = context("login-success-test", {
      origin: "https://example.test",
    });
    expect(
      await appRouter
        .createCaller(ctx)
        .auth.login({
          email: "ADMIN@example.test",
          password: "test-login-password",
        })
    ).toEqual({ success: true });
    const cookie = vi.mocked(ctx.res.cookie).mock.calls[0];
    expect(cookie[0]).toBe(COOKIE_NAME);
    ctx.req.headers.cookie = `${COOKIE_NAME}=${cookie[1]}`;
    const resolved = await createContext(ctx as never);
    expect(resolved.user).toMatchObject({
      role: "admin",
      openId: "portable-admin",
    });
  });
  it("does not allow cycling arbitrary emails to bypass the source-IP login limiter", async () => {
    const caller = appRouter.createCaller(context("login-cycle-emails-test"));
    for (let i = 0; i < 10; i++) {
      await expect(
        caller.auth.login({
          email: `wrong-${i}@example.test`,
          password: "wrong",
        })
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
    await expect(
      caller.auth.login({
        email: "admin@example.test",
        password: "test-login-password",
      })
    ).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
  });
  it("fails closed when login is not configured", async () => {
    ENV.adminPasswordHash = "";
    const ctx = context("unconfigured-login-test");
    await expect(
      appRouter
        .createCaller(ctx)
        .auth.login({ email: "admin@example.test", password: "wrong" })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(ctx.res.cookie).not.toHaveBeenCalled();
  });
  it("rejects anonymous and non-admin access to saved inquiries", async () => {
    const ctx = context("admin-query-test");
    await expect(
      appRouter.createCaller(ctx).admin.listAssessments()
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    ctx.user = { ...makeAdminUser(), role: "user" };
    await expect(
      appRouter.createCaller(ctx).admin.listAssessments()
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(mocks.listAssessments).not.toHaveBeenCalled();
  });
  it("rejects logout CSRF and public contact mutation CSRF before side effects", async () => {
    const ctx = context("cross-origin-mutation-test", {
      origin: "https://evil.test",
    });
    const caller = appRouter.createCaller(ctx);
    await expect(caller.auth.logout()).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(
      caller.contact.submit({
        name: "Test",
        email: "test@example.test",
        message: "Test message",
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(ctx.res.clearCookie).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });
  it("rejects cookie-bearing logout without Origin or Referer", async () => {
    const ctx = context("missing-origin-test", {
      cookie: `${COOKIE_NAME}=cookie`,
    });
    await expect(
      appRouter.createCaller(ctx).auth.logout()
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(ctx.res.clearCookie).not.toHaveBeenCalled();
  });
});
