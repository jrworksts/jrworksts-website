import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { createHmac } from "node:crypto";
import type { Request, Response } from "express";
import { COOKIE_NAME } from "../../shared/const";
import {
  makeAdminUser,
  hashPassword,
  sessionFromRequest,
  setSession,
  verifyPassword,
  originAllowed,
  checkLoginRateLimit,
  canLogin,
  getCookieOptions,
} from "./auth";
import { ENV, proxyTrustSetting } from "./env";

const original = { ...ENV };
let passwordHash: string;
function request(headers: Record<string, string> = {}, protocol = "https") {
  return {
    headers,
    protocol,
    get: (name: string) => headers[name.toLowerCase()],
  } as unknown as Request;
}
function sessionToken() {
  let token = "";
  setSession(
    {
      cookie: (_name: string, value: string) => {
        token = value;
      },
    } as Response,
    request(),
    makeAdminUser()
  );
  return token;
}
function signed(payload: unknown) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${createHmac("sha256", ENV.sessionSecret).update(body).digest("base64url")}`;
}
function withCookie(token: string) {
  return request({ cookie: `${COOKIE_NAME}=${token}` });
}

beforeAll(async () => {
  passwordHash = await hashPassword("correct horse battery staple");
});
beforeEach(() => {
  Object.assign(ENV, {
    adminEmail: "admin@example.test",
    adminPasswordHash: passwordHash,
    sessionSecret: "test-only-secret-abcdefghijklmnopqrstuvwxyz0123456789",
    canonicalOrigin: "https://example.test",
    isProduction: false,
  });
});
afterEach(() => {
  Object.assign(ENV, original);
  vi.useRealTimers();
});

describe("portable authentication", () => {
  it("verifies scrypt passwords and rejects wrong, excessive or malformed passwords", async () => {
    expect(
      await verifyPassword("correct horse battery staple", passwordHash)
    ).toBe(true);
    expect(await verifyPassword("wrong", passwordHash)).toBe(false);
    expect(await verifyPassword("x".repeat(1025), passwordHash)).toBe(false);
    expect(
      await verifyPassword(
        "correct horse battery staple",
        passwordHash + "$extra"
      )
    ).toBe(false);
    expect(
      await verifyPassword("correct horse battery staple", "scrypt$a$b")
    ).toBe(false);
  });
  it("authenticates only correctly signed current-configuration sessions", () => {
    const token = sessionToken();
    expect(sessionFromRequest(withCookie(token))).toMatchObject({
      openId: "portable-admin",
      role: "admin",
      email: "admin@example.test",
      loginMethod: "password",
    });
    expect(sessionFromRequest(withCookie(token + "extra"))).toBeNull();
    expect(sessionFromRequest(withCookie(token + ".extra"))).toBeNull();
    const [body, signature] = token.split(".");
    expect(
      sessionFromRequest(
        withCookie(
          `${body}.${signature[0] === "A" ? "B" : "A"}${signature.slice(1)}`
        )
      )
    ).toBeNull();
    Object.assign(ENV, {
      adminPasswordHash: passwordHash.replace(
        /^scrypt\$(.)/,
        (_match, first) => `scrypt$${first === "A" ? "B" : "A"}`
      ),
    });
    expect(sessionFromRequest(withCookie(token))).toBeNull();
  });
  it.each(["adminEmail", "adminPasswordHash", "sessionSecret"] as const)(
    "disabling %s disables existing sessions and new login",
    key => {
      const token = sessionToken();
      ENV[key] = "";
      expect(canLogin()).toBe(false);
      expect(sessionFromRequest(withCookie(token))).toBeNull();
      expect(() =>
        setSession({ cookie: vi.fn() } as never, request(), makeAdminUser())
      ).toThrow("not configured");
    }
  );
  it("requires at least 32 secret bytes, with no default identity credential", () => {
    ENV.sessionSecret = "short";
    expect(canLogin()).toBe(false);
    expect(sessionFromRequest(withCookie("arbitrary.signature"))).toBeNull();
  });
  it("expires at its exact expiration second", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const token = sessionToken();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
    expect(sessionFromRequest(withCookie(token))).toBeNull();
  });
  it("rejects signed malformed, future-issued, excessive-lifetime and wrong-role claims", () => {
    const token = sessionToken();
    const payload = JSON.parse(
      Buffer.from(token.split(".")[0], "base64url").toString("utf8")
    );
    for (const changes of [
      { exp: null },
      { iat: "0" },
      { iat: payload.iat + 60 },
      { exp: payload.exp + 1 },
      { role: "user" },
      { sub: "other" },
      { email: "other@example.test" },
    ]) {
      expect(
        sessionFromRequest(withCookie(signed({ ...payload, ...changes })))
      ).toBeNull();
    }
  });
  it("safely ignores empty and malformed cookies", () => {
    for (const cookie of [
      "",
      `${COOKIE_NAME}=%E0%A4%A`,
      `${COOKIE_NAME}=bad`,
      `${COOKIE_NAME}=${"x".repeat(5000)}`,
    ]) {
      expect(sessionFromRequest(request({ cookie }))).toBeNull();
    }
  });
  it("does not trust unvalidated forwarded protocol when setting cookies", () => {
    expect(
      getCookieOptions(request({ "x-forwarded-proto": "https" }, "http"))
    ).toMatchObject({
      secure: false,
      path: "/",
      httpOnly: true,
      sameSite: "lax",
    });
    ENV.isProduction = true;
    expect(getCookieOptions(request({}, "http")).secure).toBe(true);
  });
  it("accepts same-origin browsers and cookie-free API clients", () => {
    expect(originAllowed(request({ origin: "https://example.test" }))).toBe(
      true
    );
    expect(
      originAllowed(
        request({
          referer: "https://example.test/admin",
          cookie: `${COOKIE_NAME}=test`,
        })
      )
    ).toBe(true);
    expect(originAllowed(request())).toBe(true);
  });
  it.each([
    { origin: "https://evil.test" },
    { origin: "null" },
    { origin: "https://example.test/path" },
    { origin: "https://example.test/?query" },
    { origin: "https://user@example.test" },
    { origin: "https://example.test", "sec-fetch-site": "cross-site" },
    { referer: "https://evil.test/path" },
    { cookie: `${COOKIE_NAME}=signed-session` },
    { "sec-fetch-site": "same-origin" },
  ])("rejects bad/missing browser mutation origin: %j", headers => {
    expect(originAllowed(request(headers as Record<string, string>))).toBe(
      false
    );
  });
  it("rate limits a source IP after ten attempts and resets after the window", () => {
    vi.useFakeTimers();
    const key = "rate-test-ip";
    for (let i = 0; i < 10; i++) expect(checkLoginRateLimit(key)).toBe(true);
    expect(checkLoginRateLimit(key)).toBe(false);
    vi.advanceTimersByTime(15 * 60_000);
    expect(checkLoginRateLimit(key)).toBe(true);
  });
  it("trusts no proxy by default and rejects blanket trust", () => {
    expect(proxyTrustSetting("")).toBe(false);
    expect(proxyTrustSetting("false")).toBe(false);
    expect(proxyTrustSetting("1")).toBe(1);
    expect(proxyTrustSetting("loopback, 10.0.0.0/8")).toEqual([
      "loopback",
      "10.0.0.0/8",
    ]);
    expect(() => proxyTrustSetting("true")).toThrow("explicit");
  });
});
