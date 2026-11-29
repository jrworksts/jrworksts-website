import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Stable authentication identifier. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// TODO: Add your tables here

/**
 * Dynamically published Insights articles.
 * Written by the weekly AI agent and stored here so they appear on the site.
 */
export const insightsArticles = mysqlTable("insights_articles", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 512 }).notNull(),
  category: varchar("category", { length: 128 }).notNull(),
  excerpt: text("excerpt").notNull(),
  body: text("body").notNull(), // JSON-serialized Section[] array
  readTime: varchar("readTime", { length: 32 }).notNull().default("5 min read"),
  featured: int("featured").notNull().default(0), // 0 = false, 1 = true
  publishedAt: timestamp("publishedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InsightsArticle = typeof insightsArticles.$inferSelect;
export type InsertInsightsArticle = typeof insightsArticles.$inferInsert;

/**
 * Durable daily publication claim. One Central-time business date can produce
 * at most one automated article, even if a scheduler retry overlaps a run.
 */
export const dailyInsightPublications = mysqlTable("daily_insight_publications", {
  id: int("id").autoincrement().primaryKey(),
  businessDate: varchar("businessDate", { length: 10 }).notNull().unique(),
  status: mysqlEnum("status", ["generating", "scheduled", "published", "failed"]).notNull().default("generating"),
  articleSlug: varchar("articleSlug", { length: 255 }),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DailyInsightPublication = typeof dailyInsightPublications.$inferSelect;
export type InsertDailyInsightPublication = typeof dailyInsightPublications.$inferInsert;

/** Owner-only weekly operational email, bound to its configured standalone scheduler. */
export const insightsDigestSettings = mysqlTable("insights_digest_settings", {
  id: int("id").primaryKey(),
  scheduleCronTaskUid: varchar("schedule_cron_task_uid", { length: 65 }).unique(),
  enabled: int("enabled").notNull().default(1),
});

/** One send claim per reporting window, preventing overlapping cron deliveries. */
export const insightsDigestDeliveries = mysqlTable("insights_digest_deliveries", {
  weekEnd: varchar("weekEnd", { length: 10 }).primaryKey(),
  status: mysqlEnum("status", ["sending", "sent", "failed"]).notNull(),
  scheduleCronTaskUid: varchar("schedule_cron_task_uid", { length: 65 }).notNull(),
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Outreach prospects — organizations to contact via the daily email automation.
 * Segment: nonprofits | insurance | hvac_trades
 * Status: pending | queued | emailed | failed | replied | unsubscribed | bounced
 */
export const outreachProspects = mysqlTable("outreach_prospects", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 512 }).notNull(),
  city: varchar("city", { length: 128 }).notNull(),
  website: varchar("website", { length: 512 }),
  // A campaign seed may safely run repeatedly, but the same email route must
  // never become a second prospect record or receive a duplicate first touch.
  email: varchar("email", { length: 320 }).notNull().unique(),
  phone: varchar("phone", { length: 32 }),
  notes: text("notes"),
  segment: mysqlEnum("segment", ["nonprofits", "insurance", "hvac_trades"]).notNull(),
  status: mysqlEnum("status", ["pending", "queued", "emailed", "failed", "replied", "unsubscribed", "bounced"]).notNull().default("pending"),
  emailedAt: timestamp("emailedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OutreachProspect = typeof outreachProspects.$inferSelect;
export type InsertOutreachProspect = typeof outreachProspects.$inferInsert;

/**
 * Log of every outreach email prepared for sending. Delivery is recorded only
 * after the Gmail workflow confirms success or reports a failure.
 */
export const outreachEmails = mysqlTable("outreach_emails", {
  id: int("id").autoincrement().primaryKey(),
  runId: int("runId").notNull(),
  prospectId: int("prospectId").notNull(),
  segment: mysqlEnum("segment", ["nonprofits", "insurance", "hvac_trades"]).notNull(),
  toEmail: varchar("toEmail", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 512 }).notNull(),
  body: text("body").notNull(),
  deliveryStatus: mysqlEnum("deliveryStatus", ["queued", "sent", "failed"]).notNull().default("queued"),
  sentAt: timestamp("sentAt").defaultNow().notNull(),
  deliveredAt: timestamp("deliveredAt"),
  failedAt: timestamp("failedAt"),
  failureReason: text("failureReason"),
  gmailMessageId: varchar("gmailMessageId", { length: 256 }),
});

export type OutreachEmail = typeof outreachEmails.$inferSelect;
export type InsertOutreachEmail = typeof outreachEmails.$inferInsert;

/**
 * A single scheduled outreach batch. This keeps a verifiable expected count,
 * confirmed delivery counts, and alert state for the owner dashboard.
 */
export const outreachRuns = mysqlTable("outreach_runs", {
  id: int("id").autoincrement().primaryKey(),
  // Central-business-day claim. Its unique constraint prevents scheduler retries
  // or overlapping cron invocations from preparing more than one five-contact
  // new-business cohort on the same day.
  businessDate: varchar("businessDate", { length: 10 }).unique(),
  status: mysqlEnum("status", ["preparing", "sending", "completed", "partial_failure", "failed", "stalled"]).notNull().default("preparing"),
  expectedCount: int("expectedCount").notNull().default(0),
  sentCount: int("sentCount").notNull().default(0),
  failedCount: int("failedCount").notNull().default(0),
  unconfirmedCount: int("unconfirmedCount").notNull().default(0),
  alertSentAt: timestamp("alertSentAt"),
  lastActivityAt: timestamp("lastActivityAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OutreachRun = typeof outreachRuns.$inferSelect;
export type InsertOutreachRun = typeof outreachRuns.$inferInsert;

/**
 * Bottleneck Check™ assessment intake submissions.
 * Stores pre-call questionnaire responses so Jeremy walks in prepared.
 */
export const bottleneckAssessments = mysqlTable("bottleneck_assessments", {
  id: int("id").autoincrement().primaryKey(),
  // Contact info
  name: varchar("name", { length: 256 }).notNull(),
  company: varchar("company", { length: 256 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 32 }),
  website: varchar("website", { length: 512 }),
  industry: varchar("industry", { length: 128 }),
  teamSize: varchar("teamSize", { length: 64 }),
  // Assessment responses (JSON-serialized arrays of selected items)
  salesIssues: text("salesIssues"),
  followUpIssues: text("followUpIssues"),
  operationsIssues: text("operationsIssues"),
  technologyIssues: text("technologyIssues"),
  marketingIssues: text("marketingIssues"),
  dataIssues: text("dataIssues"),
  ownerDependencyIssues: text("ownerDependencyIssues"),
  // Open-ended
  biggestChallenge: text("biggestChallenge"),
  desiredOutcome: text("desiredOutcome"),
  // Metadata
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});

export type BottleneckAssessment = typeof bottleneckAssessments.$inferSelect;
export type InsertBottleneckAssessment = typeof bottleneckAssessments.$inferInsert;

/**
 * Public-sector and commercial contact requests collected from the new briefing page.
 * Each request type becomes a tagged handoff category for owner follow-up and CRM workflows.
 */
export const contactInquiries = mysqlTable("contact_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  requestType: varchar("requestType", { length: 64 }).notNull(),
  name: varchar("name", { length: 256 }).notNull(),
  organization: varchar("organization", { length: 512 }),
  organizationType: varchar("organizationType", { length: 128 }),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 32 }),
  website: varchar("website", { length: 512 }),
  procurementReference: varchar("procurementReference", { length: 256 }),
  workstream: varchar("workstream", { length: 256 }),
  timing: varchar("timing", { length: 128 }),
  message: text("message").notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});

export type ContactInquiry = typeof contactInquiries.$inferSelect;
export type InsertContactInquiry = typeof contactInquiries.$inferInsert;

/**
 * Buyer sourcing and supplier partnership inquiries from the Global Trade and
 * Commodities page. Individual fields preserve the commercial context needed
 * for a thoughtful follow-up without publishing confidential deal details.
 */
export const tradeInquiries = mysqlTable("trade_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  inquiryType: mysqlEnum("inquiryType", ["buyer", "supplier"]).notNull(),
  company: varchar("company", { length: 512 }).notNull(),
  contactName: varchar("contactName", { length: 256 }).notNull(),
  businessEmail: varchar("businessEmail", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 64 }),
  country: varchar("country", { length: 128 }).notNull(),
  website: varchar("website", { length: 512 }),
  productCommodity: text("productCommodity"),
  estimatedQuantity: varchar("estimatedQuantity", { length: 256 }),
  specifications: text("specifications"),
  destinationMarket: varchar("destinationMarket", { length: 256 }),
  targetDeliveryWindow: varchar("targetDeliveryWindow", { length: 256 }),
  supplyCapacity: varchar("supplyCapacity", { length: 256 }),
  currentExportMarkets: text("currentExportMarkets"),
  certifications: text("certifications"),
  targetMarkets: text("targetMarkets"),
  additionalInformation: text("additionalInformation"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});

export type TradeInquiry = typeof tradeInquiries.$inferSelect;
export type InsertTradeInquiry = typeof tradeInquiries.$inferInsert;
