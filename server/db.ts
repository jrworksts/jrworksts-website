import { desc, eq, and, gte, lt, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertInsightsArticle, InsightsArticle, insightsArticles,
  dailyInsightPublications,
  InsertUser, users,
  OutreachProspect, InsertOutreachProspect, outreachProspects,
  OutreachRun, InsertOutreachRun, outreachRuns,
  InsertOutreachEmail, outreachEmails,
  BottleneckAssessment, InsertBottleneckAssessment, bottleneckAssessments,
  ContactInquiry, InsertContactInquiry, contactInquiries,
  TradeInquiry, InsertTradeInquiry, tradeInquiries,
} from "../drizzle/schema";
import { getBundledInsightsArticleBySlug, getBundledInsightsArticles } from "./bundledInsights";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

/** Fetch all live articles ordered newest-first. Scheduled articles stay private until publish time.
 * Without DATABASE_URL, serves the bundled content/insights.json snapshot. */
export async function getAllInsightsArticles(): Promise<InsightsArticle[]> {
  const db = await getDb();
  if (!db) return getBundledInsightsArticles();
  return db
    .select()
    .from(insightsArticles)
    .where(lte(insightsArticles.publishedAt, new Date()))
    .orderBy(desc(insightsArticles.publishedAt));
}

/** Fetch live and scheduled articles for internal duplicate prevention and batch planning. */
export async function getAllStoredInsightsArticles(): Promise<InsightsArticle[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(insightsArticles).orderBy(desc(insightsArticles.publishedAt));
}

/** Fetch a single article by slug. */
export async function getInsightsArticleBySlug(slug: string): Promise<InsightsArticle | undefined> {
  const db = await getDb();
  if (!db) return getBundledInsightsArticleBySlug(slug);
  const result = await db
    .select()
    .from(insightsArticles)
    .where(and(eq(insightsArticles.slug, slug), lte(insightsArticles.publishedAt, new Date())))
    .limit(1);
  return result[0];
}

/** Insert a new article. Throws on duplicate slug. */
export async function insertInsightsArticle(article: InsertInsightsArticle): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(insightsArticles).values(article);
}

/** Claim one Central-time date before an automated Insights article is generated. */
export async function claimDailyInsightPublication(businessDate: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db
    .select()
    .from(dailyInsightPublications)
    .where(eq(dailyInsightPublications.businessDate, businessDate))
    .limit(1);
  if (existing[0]) {
    if (existing[0].status !== "failed") return false;
    await db
      .update(dailyInsightPublications)
      .set({ status: "generating", articleSlug: null, errorMessage: null })
      .where(eq(dailyInsightPublications.businessDate, businessDate));
    return true;
  }
  try {
    await db.insert(dailyInsightPublications).values({ businessDate, status: "generating" });
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (message.includes("duplicate")) return false;
    throw error;
  }
}

/** Record the outcome of a claimed daily Insights publication attempt. */
export async function markDailyInsightPublication(
  businessDate: string,
  outcome: { status: "scheduled" | "published" | "failed"; articleSlug?: string; errorMessage?: string | null }
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(dailyInsightPublications)
    .set({
      status: outcome.status,
      articleSlug: outcome.articleSlug ?? null,
      errorMessage: outcome.errorMessage ?? null,
    })
    .where(eq(dailyInsightPublications.businessDate, businessDate));
}

// ─── Outreach helpers ────────────────────────────────────────────────────────

/** Bulk-insert prospects (skips duplicates by email). */
export async function upsertOutreachProspects(prospects: InsertOutreachProspect[]): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (const p of prospects) {
    await db.insert(outreachProspects).values(p).onDuplicateKeyUpdate({
      set: {
        name: p.name,
        city: p.city,
        website: p.website,
        phone: p.phone,
        notes: p.notes,
        segment: p.segment,
      },
    });
  }
}

/** Fetch prospects that have not been emailed yet, grouped by segment. */
export async function getPendingProspects(
  segment: "nonprofits" | "insurance" | "hvac_trades",
  limit: number
): Promise<OutreachProspect[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(outreachProspects)
    .where(and(eq(outreachProspects.segment, segment), eq(outreachProspects.status, "pending")))
    .limit(limit);
}

/** Mark a prospect as queued while the scheduled Gmail task awaits delivery confirmation. */
export async function markProspectQueued(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db
    .update(outreachProspects)
    .set({ status: "queued" })
    .where(eq(outreachProspects.id, id));
}

/** Create a campaign run before its Gmail delivery work begins. */
export async function createOutreachRun(entry: InsertOutreachRun): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(outreachRuns).values(entry);
  return (result[0] as { insertId: number }).insertId;
}

/**
 * Atomically claims the single new-business outreach batch permitted for one
 * Central business date. A scheduler retry sees the existing run and cannot
 * prepare or send another first-touch cohort.
 */
export async function claimOutreachRunForBusinessDate(businessDate: string): Promise<{ claimed: boolean; run: OutreachRun }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const result = await db.insert(outreachRuns).values({
      businessDate,
      status: "preparing",
      expectedCount: 0,
      sentCount: 0,
      failedCount: 0,
      unconfirmedCount: 0,
      completedAt: null,
      lastActivityAt: new Date(),
    });
    const id = (result[0] as { insertId: number }).insertId;
    const run = (await db.select().from(outreachRuns).where(eq(outreachRuns.id, id)).limit(1))[0];
    if (!run) throw new Error("Outreach run claim was not found after creation");
    return { claimed: true, run };
  } catch (error: unknown) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    if (code !== "ER_DUP_ENTRY") throw error;
    const run = (await db.select().from(outreachRuns).where(eq(outreachRuns.businessDate, businessDate)).limit(1))[0];
    if (!run) throw new Error("Existing outreach run could not be read");
    return { claimed: false, run };
  }
}

/** Finalizes a claimed run before its recipient records are queued for delivery. */
export async function configureOutreachRun(id: number, entry: Pick<InsertOutreachRun, "status" | "expectedCount" | "sentCount" | "failedCount" | "unconfirmedCount" | "completedAt">): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(outreachRuns).set({ ...entry, lastActivityAt: new Date() }).where(eq(outreachRuns.id, id));
}

/** Log an email prepared for delivery. It is not considered sent until Gmail confirms it. */
export async function logOutreachEmail(entry: InsertOutreachEmail): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(outreachEmails).values(entry);
  return (result[0] as { insertId: number }).insertId;
}

export async function recordOutreachDeliveryResult(input: {
  runId: number;
  prospectId: number;
  success: boolean;
  gmailMessageId?: string;
  failureReason?: string;
}): Promise<{ updated: boolean; run?: OutreachRun }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const message = (await db
    .select()
    .from(outreachEmails)
    .where(and(eq(outreachEmails.runId, input.runId), eq(outreachEmails.prospectId, input.prospectId)))
    .limit(1))[0];
  if (!message || message.deliveryStatus !== "queued") return { updated: false };

  const now = new Date();
  if (input.success) {
    await db.update(outreachEmails).set({ deliveryStatus: "sent", deliveredAt: now, gmailMessageId: input.gmailMessageId || null }).where(eq(outreachEmails.id, message.id));
    await db.update(outreachProspects).set({ status: "emailed", emailedAt: now }).where(eq(outreachProspects.id, input.prospectId));
  } else {
    await db.update(outreachEmails).set({ deliveryStatus: "failed", failedAt: now, failureReason: input.failureReason || "Gmail send was not confirmed" }).where(eq(outreachEmails.id, message.id));
    await db.update(outreachProspects).set({ status: "failed" }).where(eq(outreachProspects.id, input.prospectId));
  }

  const messagesForRun = await db.select().from(outreachEmails).where(eq(outreachEmails.runId, input.runId));
  const sentCount = messagesForRun.filter((entry) => entry.deliveryStatus === "sent").length;
  const failedCount = messagesForRun.filter((entry) => entry.deliveryStatus === "failed").length;
  const unconfirmedCount = messagesForRun.filter((entry) => entry.deliveryStatus === "queued").length;
  const status = unconfirmedCount > 0 ? "sending" : failedCount > 0 && sentCount > 0 ? "partial_failure" : failedCount > 0 ? "failed" : "completed";

  await db.update(outreachRuns).set({ status, sentCount, failedCount, unconfirmedCount, lastActivityAt: now, completedAt: unconfirmedCount === 0 ? now : null }).where(eq(outreachRuns.id, input.runId));
  const updatedRun = (await db.select().from(outreachRuns).where(eq(outreachRuns.id, input.runId)).limit(1))[0];
  return { updated: true, run: updatedRun };
}

export async function getOutreachRunById(id: number): Promise<OutreachRun | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  return (await db.select().from(outreachRuns).where(eq(outreachRuns.id, id)).limit(1))[0];
}

export async function markOutreachRunAlerted(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(outreachRuns).set({ alertSentAt: new Date() }).where(eq(outreachRuns.id, id));
}

export async function getStaleOutreachRuns(cutoff: Date): Promise<OutreachRun[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(outreachRuns).where(and(eq(outreachRuns.status, "sending"), lt(outreachRuns.lastActivityAt, cutoff)));
}

export async function markOutreachRunStalled(id: number): Promise<OutreachRun | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(outreachRuns).set({ status: "stalled", lastActivityAt: new Date() }).where(eq(outreachRuns.id, id));
  return getOutreachRunById(id);
}

/** Count prospects by status for the dashboard. */
export async function getOutreachStats() {
  const db = await getDb();
  if (!db) return { total: 0, pending: 0, queued: 0, emailed: 0, failed: 0, replied: 0 };
  const all = await db.select().from(outreachProspects);
  return {
    total: all.length,
    pending: all.filter((p) => p.status === "pending").length,
    queued: all.filter((p) => p.status === "queued").length,
    emailed: all.filter((p) => p.status === "emailed").length,
    failed: all.filter((p) => p.status === "failed").length,
    replied: all.filter((p) => p.status === "replied").length,
  };
}

/** Fetch all prospects for admin view. */
export async function getAllOutreachProspects(): Promise<OutreachProspect[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(outreachProspects).orderBy(desc(outreachProspects.createdAt));
}

export async function getOutreachDashboardData() {
  const db = await getDb();
  if (!db) return { stats: await getOutreachStats(), runs: [], prospects: [], emails: [] };
  const [runs, prospects, emails] = await Promise.all([
    db.select().from(outreachRuns).orderBy(desc(outreachRuns.createdAt)).limit(20),
    db.select().from(outreachProspects).orderBy(desc(outreachProspects.createdAt)).limit(100),
    db.select().from(outreachEmails).orderBy(desc(outreachEmails.sentAt)).limit(100),
  ]);
  return { stats: await getOutreachStats(), runs, prospects, emails };
}

export async function getWeeklyOutreachSummary(weekStartsAt: Date, weekEndsAt: Date) {
  const db = await getDb();
  if (!db) return { runs: [], emails: [], stats: await getOutreachStats() };
  const [runs, emails] = await Promise.all([
    db.select().from(outreachRuns).where(and(gte(outreachRuns.createdAt, weekStartsAt), lt(outreachRuns.createdAt, weekEndsAt))).orderBy(desc(outreachRuns.createdAt)),
    db.select().from(outreachEmails).where(and(gte(outreachEmails.sentAt, weekStartsAt), lt(outreachEmails.sentAt, weekEndsAt))).orderBy(desc(outreachEmails.sentAt)),
  ]);
  return { runs, emails, stats: await getOutreachStats() };
}

// ─── Bottleneck Assessment helpers ───────────────────────────────────────────

/** Insert a new Bottleneck Check™ assessment submission. */
export async function insertBottleneckAssessment(
  data: InsertBottleneckAssessment
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(bottleneckAssessments).values(data);
  return (result[0] as { insertId: number }).insertId;
}

/** Fetch all assessment submissions ordered newest-first (for admin review). */
export async function getAllBottleneckAssessments(): Promise<BottleneckAssessment[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bottleneckAssessments).orderBy(desc(bottleneckAssessments.submittedAt));
}

// ─── Contact inquiry helpers ─────────────────────────────────────────────────

/** Store a categorized capabilities, briefing, accessibility, project, or teaming inquiry. */
export async function insertContactInquiry(data: InsertContactInquiry): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(contactInquiries).values(data);
  return (result[0] as { insertId: number }).insertId;
}

/** Fetch categorized inquiries newest-first for a future admin workflow. */
export async function getAllContactInquiries(): Promise<ContactInquiry[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contactInquiries).orderBy(desc(contactInquiries.submittedAt));
}

// ─── Global trade inquiry helpers ───────────────────────────────────────────

/** Store a buyer sourcing request or supplier partnership inquiry. */
export async function insertTradeInquiry(data: InsertTradeInquiry): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tradeInquiries).values(data);
  return (result[0] as { insertId: number }).insertId;
}

/** Fetch global trade inquiries newest-first for a future admin workflow. */
export async function getAllTradeInquiries(): Promise<TradeInquiry[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tradeInquiries).orderBy(desc(tradeInquiries.submittedAt));
}
