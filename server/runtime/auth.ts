import {
  createHash,
  createHmac,
  randomBytes,
  scrypt as nodeScrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { parse as parseCookie } from "cookie";
import type { Request, Response } from "express";
import type { User } from "../../drizzle/schema";
import { COOKIE_NAME } from "@shared/const";
import { ENV, isAdminConfigured } from "./env";

const scrypt = promisify(nodeScrypt);
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const LOGIN_WINDOW_MS = 15 * 60_000;
const MAX_RATE_KEYS = 10_000;
const attempts = new Map<string, { count: number; resetAt: number }>();
export type SessionUser = User;

function sign(value: string) {
  return createHmac("sha256", ENV.sessionSecret)
    .update(value)
    .digest("base64url");
}
function configurationVersion() {
  return createHash("sha256")
    .update(`${ENV.adminEmail.toLowerCase()}\0${ENV.adminPasswordHash}`)
    .digest("base64url");
}
function encode(payload: Record<string, unknown>) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}
function decode(value: string): Record<string, unknown> | null {
  if (
    value.length > 4096 ||
    !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/.test(value) ||
    !isAdminConfigured()
  )
    return null;
  const [body, signature] = value.split(".");
  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(sign(body))))
      return null;
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);
    if (
      !payload ||
      payload.v !== 1 ||
      !Number.isSafeInteger(payload.exp) ||
      !Number.isSafeInteger(payload.iat)
    )
      return null;
    const exp = payload.exp as number;
    const iat = payload.iat as number;
    if (
      exp <= now ||
      iat > now + 30 ||
      exp <= iat ||
      exp - iat !== SESSION_TTL_SECONDS ||
      payload.cfg !== configurationVersion()
    )
      return null;
    return payload;
  } catch {
    return null;
  }
}

export function getCookieOptions(req: Request) {
  // req.protocol observes only Express's explicitly trusted proxies. Never read forwarded headers directly.
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: ENV.isProduction || req.protocol === "https",
    path: "/",
  };
}
export function clearSession(res: Response, req: Request) {
  res.clearCookie(COOKIE_NAME, getCookieOptions(req));
}
export function setSession(res: Response, req: Request, user: SessionUser) {
  if (
    !isAdminConfigured() ||
    user.openId !== "portable-admin" ||
    user.role !== "admin" ||
    user.email?.toLowerCase() !== ENV.adminEmail.toLowerCase()
  ) {
    throw new Error("Administrator authentication is not configured");
  }
  const now = Math.floor(Date.now() / 1000);
  const token = encode({
    v: 1,
    sub: user.openId,
    email: ENV.adminEmail.toLowerCase(),
    role: "admin",
    cfg: configurationVersion(),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  });
  res.cookie(COOKIE_NAME, token, {
    ...getCookieOptions(req),
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}
function requestCookie(req: Request): string | undefined {
  const cookie =
    req.cookies?.[COOKIE_NAME] ??
    parseCookie(req.headers?.cookie || "")[COOKIE_NAME];
  return typeof cookie === "string" ? cookie : undefined;
}
export function sessionFromRequest(req: Request): SessionUser | null {
  const raw = requestCookie(req);
  const payload = raw ? decode(raw) : null;
  if (
    !payload ||
    payload.sub !== "portable-admin" ||
    payload.role !== "admin" ||
    payload.email !== ENV.adminEmail.toLowerCase()
  )
    return null;
  return makeAdminUser();
}
export function makeAdminUser(): SessionUser {
  return {
    id: 0,
    openId: "portable-admin",
    name: ENV.adminEmail || "Administrator",
    email: ENV.adminEmail || null,
    loginMethod: "password",
    role: "admin",
    createdAt: new Date(0),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
}

export async function verifyPassword(password: string, encoded: string) {
  if (
    !password ||
    Buffer.byteLength(password, "utf8") > 1024 ||
    !/^scrypt\$[A-Za-z0-9_-]{22}\$[A-Za-z0-9_-]{86}$/.test(encoded)
  )
    return false;
  const [, salt, digest] = encoded.split("$");
  try {
    const saltBytes = Buffer.from(salt, "base64url");
    const expected = Buffer.from(digest, "base64url");
    if (
      saltBytes.toString("base64url") !== salt ||
      expected.toString("base64url") !== digest
    )
      return false;
    const derived = (await scrypt(password, saltBytes, 64)) as Buffer;
    return (
      expected.length === derived.length && timingSafeEqual(expected, derived)
    );
  } catch {
    return false;
  }
}
export async function hashPassword(password: string) {
  if (!password || Buffer.byteLength(password, "utf8") > 1024)
    throw new Error("Password must contain 1–1024 UTF-8 bytes");
  const salt = randomBytes(16);
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

/** In-process, bounded per-IP limiter. The caller must not include a user-controlled email. */
export function checkLoginRateLimit(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (current && current.resetAt > now) {
    if (current.count >= 10) return false;
    current.count += 1;
    return true;
  }
  for (const [existingKey, attempt] of attempts)
    if (attempt.resetAt <= now) attempts.delete(existingKey);
  if (attempts.size >= MAX_RATE_KEYS) return false;
  attempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  return true;
}
export function canLogin() {
  return isAdminConfigured();
}

function requestHeader(req: Request, name: string): string | undefined {
  if (typeof req.get === "function") return req.get(name);
  const value = req.headers?.[name.toLowerCase()];
  return typeof value === "string" ? value : undefined;
}
function validOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password)
      return null;
    return url.origin;
  } catch {
    return null;
  }
}
export function originAllowed(req: Request) {
  const origin = requestHeader(req, "origin");
  const referer = requestHeader(req, "referer");
  const fetchSite = requestHeader(req, "sec-fetch-site");
  if (fetchSite === "cross-site") return false;
  const supplied = origin ?? referer;
  if (!supplied) {
    // Non-browser API clients may omit Origin; cookie-bearing/browser mutations must prove their origin.
    return !requestCookie(req) && !fetchSite;
  }
  const expected =
    ENV.canonicalOrigin ||
    `${req.protocol}://${requestHeader(req, "host") || ""}`;
  const actualOrigin = validOrigin(supplied);
  if (origin) {
    try {
      const url = new URL(origin);
      if (url.pathname !== "/" || url.search || url.hash) return false;
    } catch {
      return false;
    }
  }
  return actualOrigin !== null && actualOrigin === validOrigin(expected);
}
