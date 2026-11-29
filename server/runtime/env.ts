const read = (name: string) => process.env[name]?.trim() ?? "";

export const ENV = {
  databaseUrl: read("DATABASE_URL"),
  sessionSecret: read("SESSION_SECRET"),
  adminEmail: read("ADMIN_EMAIL"),
  adminPasswordHash: read("ADMIN_PASSWORD_HASH"),
  canonicalOrigin: read("CANONICAL_ORIGIN"),
  articlePublishToken: read("ARTICLE_PUBLISH_TOKEN"),
  isProduction: process.env.NODE_ENV === "production",
};

export function isAdminConfigured() {
  return Boolean(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ENV.adminEmail) &&
      /^scrypt\$[A-Za-z0-9_-]{22}\$[A-Za-z0-9_-]{86}$/.test(
        ENV.adminPasswordHash
      ) &&
      Buffer.byteLength(ENV.sessionSecret, "utf8") >= 32
  );
}

/** Trust forwarded IP/protocol only when explicitly configured for the deployment. */
export function proxyTrustSetting(
  value = read("TRUST_PROXY")
): false | number | string[] {
  if (!value || value === "false" || value === "0") return false;
  if (/^[1-9]\d*$/.test(value)) return Number(value);
  if (value === "true")
    throw new Error(
      "TRUST_PROXY must be an explicit hop count or trusted proxy addresses, not true"
    );
  return value
    .split(",")
    .map(item => item.trim())
    .filter(Boolean);
}
