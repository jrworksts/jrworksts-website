import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

// Never load the live database, auth client, SMTP transporter, or notification client.
vi.mock("./db", () => ({ getDb: vi.fn() }));
vi.mock("./emailHelper", () => ({ sendOwnerEmail: vi.fn() }));
vi.mock("./integrations/notifications", () => ({ notifyOperationalEvent: vi.fn() }));

import { getDb } from "./db";
import { sendOwnerEmail } from "./emailHelper";
import { notifyOperationalEvent } from "./integrations/notifications";
import {
  INSIGHTS_DIGEST_SETTINGS_BINDING,
  buildWeeklyInsightsEmail,
  claimWeeklyDigest,
  loadWeeklyInsightsReport,
  weeklyInsightsDigestHandler,
  weeklyInsightsWindow,
  type InsightsDigestReport,
} from "./insightsWeeklyDigest";
import {
  dailyInsightPublications,
  insightsArticles,
  insightsDigestDeliveries,
  insightsDigestSettings,
} from "../drizzle/schema";

const FROM = new Date("2026-10-31T17:00:00.000Z");
const TO = new Date("2026-11-07T18:00:00.000Z");
const NOW = new Date("2026-11-10T15:52:00.000Z");
const TASK_UID = "standalone-weekly-insights";

function article(
  overrides: Partial<InsightsDigestReport["articles"][number]> = {},
): InsightsDigestReport["articles"][number] {
  return {
    title: "Accessible information for public teams",
    slug: "accessible-information-for-public-teams",
    category: "Digital Accessibility",
    publishedAt: new Date("2026-11-04T15:00:00.000Z"),
    createdAt: new Date("2026-11-03T16:00:00.000Z"),
    readTime: "5 min read",
    ...overrides,
  };
}

function report(overrides: Partial<InsightsDigestReport> = {}): InsightsDigestReport {
  return { from: FROM, to: TO, articles: [], failures: [], ...overrides };
}

// A queued, thenable Drizzle stand-in: limit/orderBy and directly awaited where
// queries all resolve locally. No real connection or write is possible.
function database(selectResults: unknown[][] = []) {
  const queries: Array<{
    from: ReturnType<typeof vi.fn>;
    where: ReturnType<typeof vi.fn>;
    limit: ReturnType<typeof vi.fn>;
    orderBy: ReturnType<typeof vi.fn>;
  }> = [];
  const insertValues = vi.fn().mockResolvedValue([{ affectedRows: 1 }]);
  const updateWhere = vi.fn().mockResolvedValue([{ affectedRows: 1 }]);
  const updateSet = vi.fn().mockReturnValue({ where: updateWhere });
  const db = {
    select: vi.fn(() => {
      const rows = selectResults.shift() ?? [];
      const query = {
        from: vi.fn(),
        where: vi.fn(),
        limit: vi.fn().mockResolvedValue(rows),
        orderBy: vi.fn().mockResolvedValue(rows),
        then: Promise.resolve(rows).then.bind(Promise.resolve(rows)),
      };
      query.from.mockReturnValue(query);
      query.where.mockReturnValue(query);
      queries.push(query);
      return query;
    }),
    insert: vi.fn().mockReturnValue({ values: insertValues }),
    update: vi.fn().mockReturnValue({ set: updateSet }),
  };
  vi.mocked(getDb).mockResolvedValue(db as unknown as NonNullable<Awaited<ReturnType<typeof getDb>>>);
  return { db, queries, insertValues, updateSet, updateWhere };
}

function response() {
  const json = vi.fn();
  const status = vi.fn();
  const res = { status, json };
  status.mockReturnValue(res);
  return { res: res as unknown as Response, status, json };
}

function authenticate() {
  vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "true");
  vi.stubEnv("SCHEDULER_TOKEN", "digest-test-secret");
  vi.stubEnv("ARTICLE_PUBLISH_TOKEN", "manual-test-secret");
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("CANONICAL_ORIGIN", "");
  vi.mocked(sendOwnerEmail).mockResolvedValue(true);
  vi.mocked(notifyOperationalEvent).mockResolvedValue(true);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("buildWeeklyInsightsEmail", () => {
  it("uses CANONICAL_ORIGIN for standalone article links", () => {
    vi.stubEnv("CANONICAL_ORIGIN", "https://portable.example/");
    const email = buildWeeklyInsightsEmail(report({ articles: [article()] }));
    expect(email.text).toContain("https://portable.example/insights/accessible-information-for-public-teams");
    expect(email.html).toContain('href="https://portable.example/insights/accessible-information-for-public-teams"');
    expect(email.html).not.toContain('href="https://jrworksts.com');
  });

  it("rejects unsafe canonical origins rather than creating hostile links", () => {
    vi.stubEnv("CANONICAL_ORIGIN", "javascript:alert(1)");
    expect(() => buildWeeklyInsightsEmail(report())).toThrow("CANONICAL_ORIGIN");
  });

  it("separates published articles from only newly scheduled articles using a half-open window", () => {
    const articles = [
      article({ title: "Published at start", publishedAt: FROM, createdAt: new Date("2026-10-20T00:00:00Z") }),
      article({ title: "Published just before end", publishedAt: new Date(TO.getTime() - 1) }),
      article({ title: "Scheduled at end", publishedAt: TO, createdAt: FROM }),
      article({ title: "New future queue", publishedAt: new Date("2026-11-12T15:00:00Z"), createdAt: new Date(TO.getTime() - 1) }),
      article({ title: "Old future queue excluded", publishedAt: new Date("2026-11-12T15:00:00Z"), createdAt: new Date(FROM.getTime() - 1) }),
      article({ title: "Created at end excluded", publishedAt: new Date("2026-11-12T15:00:00Z"), createdAt: TO }),
      article({ title: "Old publication excluded", publishedAt: new Date(FROM.getTime() - 1), createdAt: new Date(FROM.getTime() - 2) }),
    ];
    const email = buildWeeklyInsightsEmail(report({ articles }));
    const publishedSection = email.html.split("Published this week")[1].split("Newly scheduled articles")[0];
    const scheduledSection = email.html.split("Newly scheduled articles")[1].split("Scheduling issues")[0];

    expect(email.html).toContain("2 published · 2 newly scheduled · 0 issues");
    expect(email.text).toContain("2 published | 2 newly scheduled | 0 scheduling failures");
    for (const title of ["Published at start", "Published just before end"]) {
      expect(publishedSection).toContain(title);
      expect(scheduledSection).not.toContain(title);
    }
    for (const title of ["Scheduled at end", "New future queue"]) {
      expect(scheduledSection).toContain(title);
      expect(publishedSection).not.toContain(title);
    }
    for (const title of ["Old future queue excluded", "Created at end excluded", "Old publication excluded"]) {
      expect(email.html).not.toContain(title);
      expect(email.text).not.toContain(title);
    }
  });

  it("clearly labels future links unavailable until publication in HTML and text", () => {
    const email = buildWeeklyInsightsEmail(report({
      articles: [article(), article({ title: "Queued article", slug: "queued-article", publishedAt: new Date("2026-11-12T15:00:00Z") })],
    }));
    expect(email.html).toContain("Scheduled article URLs remain unavailable until their publication time.");
    expect(email.html).toContain("Article URL (available after publication)");
    expect(email.html).toContain('href="https://jrworksts.com/insights/queued-article"');
    expect(email.text).toContain("Available after publication: https://jrworksts.com/insights/queued-article");
    expect(email.html.match(/>Read article<\/a>/g)).toHaveLength(1);
    expect(email.html).toContain("Scheduled: Nov 12, 2026");
    expect(email.html).toContain("Published: Nov 4, 2026");
  });

  it("escapes titles, category, reading time, failure dates and error text without corrupting plain text", () => {
    const title = 'A <script>alert("x")</script> & \'team\'';
    const errorMessage = 'SMTP <img src=x onerror="boom"> & \'failed\'';
    const email = buildWeeklyInsightsEmail(report({
      articles: [article({ title, category: 'Public <teams> & "partners"', readTime: "5 < 6 & 'minutes'" })],
      failures: [{ businessDate: "2026-11-03<script>", errorMessage }],
    }));
    expect(email.html).toContain("A &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;team&#39;");
    expect(email.html).toContain("Public &lt;teams&gt; &amp; &quot;partners&quot;");
    expect(email.html).toContain("5 &lt; 6 &amp; &#39;minutes&#39;");
    expect(email.html).toContain("2026-11-03&lt;script&gt;: SMTP &lt;img src=x onerror=&quot;boom&quot;&gt; &amp; &#39;failed&#39;");
    expect(email.html).not.toContain("<script>");
    expect(email.html).not.toContain("<img src=x");
    expect(email.text).toContain(title);
    expect(email.text).toContain(errorMessage);
  });

  it.each([
    ['javascript:alert(1)" onclick="alert(2)', "javascript%3Aalert(1)%22%20onclick%3D%22alert(2)"],
    ["../../admin?x=1&y=#fragment", "..%2F..%2Fadmin%3Fx%3D1%26y%3D%23fragment"],
    ["https://evil.example/path", "https%3A%2F%2Fevil.example%2Fpath"],
    ["team's \"guide\" <test> & café", "team's%20%22guide%22%20%3Ctest%3E%20%26%20caf%C3%A9"],
  ])("keeps hostile slug %s inside an encoded same-origin URL", (slug, encoded) => {
    const email = buildWeeklyInsightsEmail(report({ articles: [article({ slug })] }));
    const url = `https://jrworksts.com/insights/${encoded}`;
    expect(email.text).toContain(url);
    expect(email.html).toContain(`href="${url.replace(/'/g, "&#39;")}"`);
    expect(email.html).not.toMatch(/href="javascript:/i);
    const parsed = new URL(url);
    expect(parsed.origin).toBe("https://jrworksts.com");
    expect(parsed.pathname).toBe(`/insights/${encoded}`);
    expect(parsed.search).toBe("");
    expect(parsed.hash).toBe("");
  });

  it("renders clear empty sections and zero totals", () => {
    const email = buildWeeklyInsightsEmail(report());
    expect(email.html).toContain("0 published · 0 newly scheduled · 0 issues");
    expect(email.html.match(/No articles in this section for the reporting period\./g)).toHaveLength(2);
    expect(email.html).toContain("No recorded scheduling failures in this reporting period.");
    expect(email.text).toContain("Published this week\n\nNewly scheduled\n\nScheduling issues");
    expect(email.text).toContain("No recorded scheduling failures in this reporting period.");
    expect(email.html).not.toContain("Read article");
    expect(email.html).not.toContain("Article URL (available after publication)");
  });

  it("uses a readable fallback for missing and empty failure messages", () => {
    const email = buildWeeklyInsightsEmail(report({ failures: [
      { businessDate: "2026-11-03", errorMessage: null },
      { businessDate: "2026-11-04", errorMessage: "" },
    ] }));
    expect(email.html).toContain("0 published · 0 newly scheduled · 2 issues");
    for (const date of ["2026-11-03", "2026-11-04"]) {
      expect(email.html).toContain(`${date}: Generation did not complete`);
      expect(email.text).toContain(`${date}: Generation did not complete`);
    }
  });

  it("is a branded operational report, not a marketing newsletter or publication change", () => {
    const email = buildWeeklyInsightsEmail(report());
    expect(email.subject).toBe("JRWorks Insights: Weekly article summary | Nov 7, 2026");
    expect(email.html).toContain("JRWorks Insights");
    expect(email.html).toContain("background:#111111");
    expect(email.html).toContain("background:#E8AE2D");
    expect(email.html).toContain("Oct 31, 2026 to Nov 7, 2026 · Central time");
    expect(email.html).toContain("Individual article alerts are off. Daily website publication continues unchanged.");
    expect(email.text).toContain("This consolidated operational summary replaces individual article alerts. Daily publication and the Tuesday content batch are unchanged.");
    expect(email.html).toContain("JRWorks Technical Solutions LLC");
    expect(email.text).toContain("jwells@jrworksts.com");
    expect(`${email.subject}\n${email.html}\n${email.text}`).not.toMatch(/newsletter|unsubscribe|subscribe now/i);
    expect(sendOwnerEmail).not.toHaveBeenCalled();
    expect(notifyOperationalEvent).not.toHaveBeenCalled();
  });
});

describe("weeklyInsightsWindow: Saturday noon America/Chicago", () => {
  it.each([
    ["2026-11-10T15:52:00Z", "2026-11-07", "2026-10-31T17:00:00.000Z", "2026-11-07T18:00:00.000Z"],
    ["2026-11-07T17:59:59.999Z", "2026-10-31", "2026-10-24T17:00:00.000Z", "2026-10-31T17:00:00.000Z"],
    ["2026-11-07T18:00:00Z", "2026-11-07", "2026-10-31T17:00:00.000Z", "2026-11-07T18:00:00.000Z"],
    ["2026-03-14T16:59:59.999Z", "2026-03-07", "2026-02-28T18:00:00.000Z", "2026-03-07T18:00:00.000Z"],
    ["2026-03-14T17:00:00Z", "2026-03-14", "2026-03-07T18:00:00.000Z", "2026-03-14T17:00:00.000Z"],
    ["2026-11-07T00:30:00Z", "2026-10-31", "2026-10-24T17:00:00.000Z", "2026-10-31T17:00:00.000Z"],
    ["2027-01-02T18:00:00Z", "2027-01-02", "2026-12-26T18:00:00.000Z", "2027-01-02T18:00:00.000Z"],
  ])("resolves %s to the last fully closed weekly window", (now, weekEnd, from, to) => {
    const window = weeklyInsightsWindow(new Date(now));
    expect(window.weekEnd).toBe(weekEnd);
    expect(window.from.toISOString()).toBe(from);
    expect(window.to.toISOString()).toBe(to);
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", weekday: "long", hour: "numeric", minute: "2-digit", hour12: false,
    });
    for (const endpoint of [window.from, window.to]) {
      expect(formatter.format(endpoint)).toBe("Saturday 12:00");
    }
  });

  it.each([
    ["2026-03-14T17:00:00Z", 167],
    ["2026-11-07T18:00:00Z", 169],
    ["2026-11-14T18:00:00Z", 168],
  ])("has the correct elapsed hours across DST at %s", (now, hours) => {
    const window = weeklyInsightsWindow(new Date(now));
    expect((window.to.getTime() - window.from.getTime()) / 3_600_000).toBe(hours);
  });

  it("uses the injected current time when called without arguments", () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    expect(weeklyInsightsWindow()).toEqual({ weekEnd: "2026-11-07", from: FROM, to: TO });
  });
});

describe("loadWeeklyInsightsReport", () => {
  it("loads article and scheduling-failure records without sending or writing", async () => {
    const articles = [article()];
    const failures = [{ businessDate: "2026-11-03", errorMessage: "generation failed" }];
    const { db, queries } = database([articles, failures]);
    expect(await loadWeeklyInsightsReport(FROM, TO)).toEqual(report({ articles, failures }));
    expect(queries[0].from).toHaveBeenCalledWith(insightsArticles);
    expect(queries[0].where).toHaveBeenCalledOnce();
    expect(queries[0].orderBy).toHaveBeenCalledOnce();
    expect(db.select).toHaveBeenNthCalledWith(2, {
      businessDate: dailyInsightPublications.businessDate,
      errorMessage: dailyInsightPublications.errorMessage,
    });
    expect(queries[1].from).toHaveBeenCalledWith(dailyInsightPublications);
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
    expect(sendOwnerEmail).not.toHaveBeenCalled();
  });

  it("rejects if the database is unavailable", async () => {
    vi.mocked(getDb).mockResolvedValue(null);
    await expect(loadWeeklyInsightsReport(FROM, TO)).rejects.toThrow("Database not available");
  });
});

describe("claimWeeklyDigest", () => {
  it("defaults to the standalone settings binding without any platform task UID", async () => {
    const { insertValues } = database();
    expect(INSIGHTS_DIGEST_SETTINGS_BINDING).toBe("standalone-weekly-insights");
    expect(await claimWeeklyDigest("2026-11-07")).toBe(true);
    expect(insertValues).toHaveBeenCalledWith({ weekEnd: "2026-11-07", status: "sending", scheduleCronTaskUid: INSIGHTS_DIGEST_SETTINGS_BINDING });
  });

  it("inserts a durable sending claim for the reporting week", async () => {
    const { db, insertValues } = database();
    expect(await claimWeeklyDigest("2026-11-07", TASK_UID)).toBe(true);
    expect(db.insert).toHaveBeenCalledWith(insightsDigestDeliveries);
    expect(insertValues).toHaveBeenCalledWith({ weekEnd: "2026-11-07", status: "sending", scheduleCronTaskUid: TASK_UID });
    expect(db.update).not.toHaveBeenCalled();
  });

  it.each([0, 1])("only reclaims a failed duplicate if one row is affected (%s)", async (affectedRows) => {
    const { db, insertValues, updateSet, updateWhere } = database();
    insertValues.mockRejectedValue(new Error("Duplicate entry for key PRIMARY"));
    updateWhere.mockResolvedValue([{ affectedRows }]);
    expect(await claimWeeklyDigest("2026-11-07", TASK_UID)).toBe(affectedRows === 1);
    expect(db.update).toHaveBeenCalledWith(insightsDigestDeliveries);
    expect(updateSet).toHaveBeenCalledWith({ status: "sending", errorMessage: null });
  });

  it("recognizes duplicate errors wrapped in a driver cause", async () => {
    const { insertValues, updateWhere } = database();
    insertValues.mockRejectedValue(new Error("Failed query", { cause: new Error("Duplicate entry") }));
    updateWhere.mockResolvedValue([{ affectedRows: 0 }]);
    expect(await claimWeeklyDigest("2026-11-07", TASK_UID)).toBe(false);
  });

  it("does not misclassify non-duplicate insert failures as successful claims", async () => {
    const { db, insertValues } = database();
    insertValues.mockRejectedValue(new Error("Database connection lost"));
    await expect(claimWeeklyDigest("2026-11-07", TASK_UID)).rejects.toThrow("Database connection lost");
    expect(db.update).not.toHaveBeenCalled();
  });
});

describe("weeklyInsightsDigestHandler", () => {
  const req = { headers: { authorization: "Bearer digest-test-secret" }, url: "/api/scheduled/insights-weekly-digest" } as Request;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    authenticate();
  });

  it("queries deterministic standalone settings and ignores platform cookies or caller task IDs", async () => {
    const { db, queries } = database([[{ enabled: 0, scheduleCronTaskUid: TASK_UID }]]);
    const { res } = response();
    await weeklyInsightsDigestHandler({ ...req, body: { taskUid: "untrusted-old-platform-uid" }, cookies: { session: "old-session" } } as unknown as Request, res);
    const { MySqlDialect } = await import("drizzle-orm/mysql-core");
    const query = new MySqlDialect().sqlToQuery(queries[0].where.mock.calls[0][0]);
    expect(query.params).toEqual([INSIGHTS_DIGEST_SETTINGS_BINDING]);
    expect(db.insert).not.toHaveBeenCalled();
    expect(sendOwnerEmail).not.toHaveBeenCalled();
  });

  it("rejects explicit publishing credentials before database or SMTP access", async () => {
    const { res, status } = response();
    await weeklyInsightsDigestHandler({ ...req, headers: { authorization: "Bearer manual-test-secret" } } as Request, res);
    expect(status).toHaveBeenCalledWith(403);
    expect(getDb).not.toHaveBeenCalled();
    expect(sendOwnerEmail).not.toHaveBeenCalled();
  });

  it("forbids unauthenticated requests before database access or email", async () => {
    vi.stubEnv("SCHEDULER_TOKEN", "wrong-secret");
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(status).toHaveBeenCalledWith(403);
    expect(json).toHaveBeenCalledWith({ error: "scheduler-only endpoint or content automation disabled" });
    expect(getDb).not.toHaveBeenCalled();
    expect(sendOwnerEmail).not.toHaveBeenCalled();
    expect(notifyOperationalEvent).not.toHaveBeenCalled();
  });

  it.each(["", "false", "1", "yes"])("forbids automation-disabled requests: %s", async (value) => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", value);
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(status).toHaveBeenCalledWith(403);
    expect(json).toHaveBeenCalledWith({ error: "scheduler-only endpoint or content automation disabled" });
    expect(getDb).not.toHaveBeenCalled();
    expect(sendOwnerEmail).not.toHaveBeenCalled();
    expect(notifyOperationalEvent).not.toHaveBeenCalled();
  });

  it.each([
    ["orphan", []],
    ["disabled", [{ id: 1, enabled: 0, scheduleCronTaskUid: TASK_UID }]],
  ])("skips a %s task without a claim, notification, or email", async (_label, settings) => {
    const { db, queries } = database([settings]);
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(json).toHaveBeenCalledWith({ ok: true, skipped: "orphan-or-disabled" });
    expect(status).not.toHaveBeenCalled();
    expect(queries[0].from).toHaveBeenCalledWith(insightsDigestSettings);
    expect(queries[0].limit).toHaveBeenCalledWith(1);
    expect(db.select).toHaveBeenCalledOnce();
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
    expect(sendOwnerEmail).not.toHaveBeenCalled();
    expect(notifyOperationalEvent).not.toHaveBeenCalled();
  });

  it("skips an already-claimed week without loading the report or sending", async () => {
    const { db, insertValues, updateWhere, updateSet } = database([[{ enabled: 1, scheduleCronTaskUid: TASK_UID }]]);
    insertValues.mockRejectedValue(new Error("Duplicate entry"));
    updateWhere.mockResolvedValue([{ affectedRows: 0 }]);
    const { res, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(json).toHaveBeenCalledWith({ ok: true, skipped: "already-claimed", weekEnd: "2026-11-07" });
    expect(db.select).toHaveBeenCalledOnce();
    expect(updateSet).not.toHaveBeenCalledWith(expect.objectContaining({ status: "sent" }));
    expect(sendOwnerEmail).not.toHaveBeenCalled();
    expect(notifyOperationalEvent).not.toHaveBeenCalled();
  });

  it("sends one consolidated report and records a receipt only after SMTP acceptance", async () => {
    const articles = [article(), article({ title: "Next article", slug: "next-article", publishedAt: new Date("2026-11-12T15:00:00Z") })];
    const failures = [{ businessDate: "2026-11-04", errorMessage: "generation failed" }];
    const { db, updateSet, insertValues } = database([[{ enabled: 1, scheduleCronTaskUid: TASK_UID }], articles, failures]);
    vi.mocked(sendOwnerEmail).mockImplementation(async () => {
      expect(insertValues).toHaveBeenCalledOnce();
      expect(updateSet).not.toHaveBeenCalled();
      return true;
    });
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(sendOwnerEmail).toHaveBeenCalledOnce();
    expect(sendOwnerEmail).toHaveBeenCalledWith(buildWeeklyInsightsEmail(report({ articles, failures })));
    expect(db.update).toHaveBeenCalledWith(insightsDigestDeliveries);
    expect(updateSet).toHaveBeenCalledOnce();
    expect(updateSet).toHaveBeenCalledWith({ status: "sent", sentAt: NOW, errorMessage: null });
    expect(json).toHaveBeenCalledWith({ ok: true, emailSent: true, weekEnd: "2026-11-07", articleCount: 2, failures: 1 });
    expect(status).not.toHaveBeenCalled();
    expect(notifyOperationalEvent).not.toHaveBeenCalled();
  });

  it("still sends the weekly operational report when all sections are empty", async () => {
    database([[{ enabled: 1, scheduleCronTaskUid: TASK_UID }], [], []]);
    const { res, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(sendOwnerEmail).toHaveBeenCalledOnce();
    expect(sendOwnerEmail).toHaveBeenCalledWith(buildWeeklyInsightsEmail(report()));
    expect(json).toHaveBeenCalledWith({ ok: true, emailSent: true, weekEnd: "2026-11-07", articleCount: 0, failures: 0 });
  });

  it.each(["false return", "thrown error"])("never marks SMTP failure sent (%s)", async (mode) => {
    const { updateSet } = database([[{ enabled: 1, scheduleCronTaskUid: TASK_UID }], [article()], []]);
    const error = mode === "false return"
      ? "Weekly Insights SMTP delivery failed; report has not been marked sent."
      : "SMTP rejected authentication";
    if (mode === "false return") vi.mocked(sendOwnerEmail).mockResolvedValue(false);
    else vi.mocked(sendOwnerEmail).mockRejectedValue(new Error(error));
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(sendOwnerEmail).toHaveBeenCalledOnce();
    expect(updateSet).toHaveBeenCalledOnce();
    expect(updateSet).toHaveBeenCalledWith({ status: "failed", errorMessage: error });
    expect(updateSet).not.toHaveBeenCalledWith(expect.objectContaining({ status: "sent" }));
    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({ error, context: { url: req.url, binding: TASK_UID }, timestamp: NOW.toISOString() });
    expect(notifyOperationalEvent).toHaveBeenCalledOnce();
    expect(notifyOperationalEvent).toHaveBeenCalledWith(expect.objectContaining({
      title: "JRWorks weekly Insights email could not complete",
      content: expect.stringContaining("No individual article alerts were re-enabled."),
    }));
  });

  it("preserves the original SMTP error if the operational notification fails", async () => {
    const { updateSet } = database([[{ enabled: 1, scheduleCronTaskUid: TASK_UID }], [], []]);
    vi.mocked(sendOwnerEmail).mockResolvedValue(false);
    vi.mocked(notifyOperationalEvent).mockRejectedValue(new Error("Notification service unavailable"));
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ error: "Weekly Insights SMTP delivery failed; report has not been marked sent." }));
    expect(updateSet).toHaveBeenCalledWith(expect.objectContaining({ status: "failed" }));
  });

  it("does not reopen an SMTP-accepted claim when recording its receipt fails", async () => {
    const { updateSet, updateWhere } = database([[{ enabled: 1, scheduleCronTaskUid: TASK_UID }], [], []]);
    updateWhere.mockRejectedValue(new Error("Receipt write interrupted"));
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(sendOwnerEmail).toHaveBeenCalledOnce();
    expect(updateSet).toHaveBeenCalledOnce();
    expect(updateSet).toHaveBeenCalledWith({ status: "sent", sentAt: NOW, errorMessage: null });
    expect(updateSet).not.toHaveBeenCalledWith(expect.objectContaining({ status: "failed" }));
    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ error: "Receipt write interrupted" }));
  });

  it("reports unavailable database without sending or claiming a week", async () => {
    vi.mocked(getDb).mockResolvedValue(null);
    const { res, status, json } = response();
    await weeklyInsightsDigestHandler(req, res);
    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ error: "Database not available" }));
    expect(sendOwnerEmail).not.toHaveBeenCalled();
    expect(notifyOperationalEvent).toHaveBeenCalledOnce();
  });
});

describe("publication alert consolidation regressions", () => {
  it("renders actual Central publication times rather than assuming every article is at 9 AM", () => {
    const email = buildWeeklyInsightsEmail(report({ articles: [
      article({ title: "Afternoon manual publication", publishedAt: new Date("2026-11-04T20:30:00Z") }),
      article({ title: "Noon future publication", slug: "noon-future", publishedAt: TO }),
    ] }));
    expect(email.html).toContain("Published: Nov 4, 2026 at 2:30 PM Central");
    expect(email.html).toContain("Scheduled: Nov 7, 2026 at 12:00 PM Central");
    expect(email.html).not.toContain("9:00 AM Central for automated articles");
  });

  it.each(["dailyInsights.ts", "scheduledArticle.ts", "articlePublishHandler.ts"])(
    "keeps individual article notifyOperationalEvent calls disabled in %s",
    async (file) => {
      const { readFile } = await import("node:fs/promises");
      const source = await readFile(new URL(file, import.meta.url), "utf8");
      expect(source).not.toMatch(/\bnotifyOperationalEvent\s*\(/);
      expect(source).toContain("insertInsightsArticle");
    },
  );
});
