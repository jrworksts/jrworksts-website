import { z } from "zod";
import type { Request, Response } from "express";
import {
  claimDailyInsightPublication,
  getAllStoredInsightsArticles,
  markDailyInsightPublication,
  insertInsightsArticle,
} from "./db";
import { insightsLLMModel, invokeLLM, listLLMModels } from "./integrations/llm";
import { contentAutomationEnabled, verifySchedulerRequest } from "./integrations/scheduler";
import {
  SEARCH_FOCUSED_INSIGHT_CATEGORIES,
  type SearchFocusedInsightCategory,
} from "../shared/seo";

const CHICAGO_TIME_ZONE = "America/Chicago";
const MIN_WORDS = 850;
const MAX_WORDS = 1_650;
export const INSIGHTS_BATCH_DAYS = 14;

const articleSectionSchema = z
  .object({
    type: z.enum(["heading", "subheading", "paragraph", "list", "callout"]),
    content: z.string(),
    items: z.array(z.string()),
  })
  .strict();

const generatedArticleSchema = z
  .object({
    title: z.string(),
    category: z.enum(SEARCH_FOCUSED_INSIGHT_CATEGORIES),
    excerpt: z.string(),
    body: z.array(articleSectionSchema),
  })
  .strict();

export type GeneratedInsightArticle = z.infer<typeof generatedArticleSchema>;

export type InsightTopic = {
  category: SearchFocusedInsightCategory;
  focusKeyword: string;
  audience: string;
  readerQuestion: string;
  decisionContext: string;
  relatedRoute: string;
  relatedService: string;
};

export const INSIGHT_TOPIC_ROTATION: readonly InsightTopic[] = [
  {
    category: "Digital Accessibility",
    focusKeyword: "website accessibility review for public agencies",
    audience: "public information, communications, digital-service, and IT leaders",
    readerQuestion: "What should our team review first when public webpages and PDFs may be difficult to use?",
    decisionContext: "planning a practical accessibility review, remediation sequence, or accessible-content workflow",
    relatedRoute: "/accessibility",
    relatedService: "digital accessibility and document remediation",
  },
  {
    category: "Digital Modernization",
    focusKeyword: "public website modernization strategy",
    audience: "public-sector digital-service, communications, and program teams",
    readerQuestion: "How can we modernize a public-facing website without losing essential content or creating a difficult handoff?",
    decisionContext: "scoping a website, portal, CMS, or public digital-service improvement",
    relatedRoute: "/capabilities",
    relatedService: "web, software, and digital modernization",
  },
  {
    category: "Public Communication",
    focusKeyword: "public communication strategy for government programs",
    audience: "program managers, public information officers, and communications teams",
    readerQuestion: "How do we turn a complex public program into communication people can understand and act on?",
    decisionContext: "building a communications plan, message architecture, or campaign delivery approach",
    relatedRoute: "/capabilities",
    relatedService: "strategic communications and campaign delivery",
  },
  {
    category: "Program Engagement",
    focusKeyword: "community engagement plan for public programs",
    audience: "program owners, community-engagement leaders, and public-facing service teams",
    readerQuestion: "What makes an engagement plan useful after the first announcement has been made?",
    decisionContext: "planning stakeholder outreach, adoption support, feedback loops, or staff capacity building",
    relatedRoute: "/who-we-serve",
    relatedService: "program engagement and capacity building",
  },
  {
    category: "Higher Education",
    focusKeyword: "higher education program marketing strategy",
    audience: "higher-education, workforce, continuing-education, and public-program leaders",
    readerQuestion: "How can a program help prospective learners find, understand, and act on the right information?",
    decisionContext: "improving enrollment communication, program marketing, learner-facing content, or engagement measurement",
    relatedRoute: "/higher-education-programs",
    relatedService: "higher education and program engagement",
  },
  {
    category: "Destination Experience",
    focusKeyword: "destination website and visitor information strategy",
    audience: "destination organizations, visitor-serving programs, and place-based communications teams",
    readerQuestion: "How can visitor information, content, and digital touchpoints work together more effectively?",
    decisionContext: "improving destination communications, visitor information, public-facing web content, or digital experience",
    relatedRoute: "/destination-place-marketing",
    relatedService: "destination and place marketing",
  },
  {
    category: "Audience Research",
    focusKeyword: "audience research for public programs",
    audience: "public agencies, program teams, and mission-led organizations",
    readerQuestion: "What should a team learn before choosing messages, channels, or campaign measures?",
    decisionContext: "planning audience research, surveys, performance benchmarks, or reporting",
    relatedRoute: "/capabilities",
    relatedService: "research, data, and performance insights",
  },
  {
    category: "Community Programs",
    focusKeyword: "digital communication for community development programs",
    audience: "community, economic-development, and mission-led program teams",
    readerQuestion: "How can a community-facing initiative make its information, participation path, and digital tools more useful?",
    decisionContext: "strengthening program visibility, stakeholder access, digital tools, and ongoing communication",
    relatedRoute: "/who-we-serve",
    relatedService: "community and economic-development program support",
  },
  {
    category: "Government Teaming",
    focusKeyword: "government contractor teaming communications and digital services",
    audience: "prime contractors, systems integrators, and public-sector delivery partners",
    readerQuestion: "How should a prime assess and structure a specialist communications or digital workstream?",
    decisionContext: "evaluating a defined subcontract workstream or a complementary delivery capability",
    relatedRoute: "/contracting",
    relatedService: "qualified public-sector teaming support",
  },
] as const;

const unsafeClaimPatterns = [
  /\bguarantee(?:d)?\b/i,
  /\bfully compliant\b/i,
  /\b(?:ADA|WCAG|Section 508)[ -]?certified\b/i,
  /\bTexas HUB(?: Certified)?\b/i,
  /\b(?:Black|minority)[ -]?owned\b/i,
  /\bwe (?:audited|assessed|reviewed)\b/i,
  /\b(?:\d+(?:\.\d+)?%|\$\s?\d[\d,]*)\b/,
];

const unsafeClaimReason = (text: string) => {
  const match = unsafeClaimPatterns.find((pattern) => pattern.test(text));
  return match ? `Unsupported or overly specific claim detected: ${match}` : undefined;
};

const textFromBody = (body: GeneratedInsightArticle["body"]) =>
  body
    .flatMap((section) => [section.content, ...section.items])
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

const titleKey = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

export function chicagoBusinessDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CHICAGO_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function topicForDate(date: string): InsightTopic {
  const base = Date.UTC(2026, 0, 1);
  const current = Date.parse(`${date}T00:00:00Z`);
  const dayOffset = Math.max(0, Math.floor((current - base) / 86_400_000));
  return INSIGHT_TOPIC_ROTATION[dayOffset % INSIGHT_TOPIC_ROTATION.length];
}

/** Calendar dates for one Tuesday-created two-week Insights queue. */
export function twoWeekBatchDates(startDate: string): string[] {
  const start = new Date(`${startDate}T00:00:00.000Z`);
  return Array.from({ length: INSIGHTS_BATCH_DAYS }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
}

/** Resolve a 9:00 AM America/Chicago publication window without an extra time-zone package. */
export function centralPublicationTime(businessDate: string): Date {
  const intendedUtc = new Date(`${businessDate}T09:00:00.000Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CHICAGO_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(intendedUtc)
    .reduce<Record<string, number>>((values, part) => {
      if (part.type !== "literal") values[part.type] = Number(part.value);
      return values;
    }, {});
  const displayedAsUtc = Date.UTC(
    parts.year,
    (parts.month ?? 1) - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );
  return new Date(intendedUtc.getTime() + (intendedUtc.getTime() - displayedAsUtc));
}

export function validateGeneratedInsightArticle(
  input: unknown,
  existingTitles: string[] = []
): GeneratedInsightArticle {
  const article = generatedArticleSchema.parse(input);
  const serialized = [article.title, article.excerpt, textFromBody(article.body)].join(" ");
  const words = wordCount(serialized);

  if (article.title.length < 35 || article.title.length > 85) {
    throw new Error("Daily Insights title must be 35 to 85 characters.");
  }
  if (article.excerpt.length < 110 || article.excerpt.length > 220) {
    throw new Error("Daily Insights excerpt must be 110 to 220 characters.");
  }
  if (words < MIN_WORDS || words > MAX_WORDS) {
    throw new Error(`Daily Insights body must be ${MIN_WORDS} to ${MAX_WORDS} words; received ${words}.`);
  }
  if (/—|--/.test(serialized)) {
    throw new Error("Daily Insights content may not use em dashes or double dashes.");
  }
  const unsafeReason = unsafeClaimReason(serialized);
  if (unsafeReason) throw new Error(unsafeReason);
  if (article.body.filter((section) => section.type === "heading").length < 4) {
    throw new Error("Daily Insights article must include at least four useful section headings.");
  }
  if (!article.body.some((section) => section.type === "list" && section.items.length >= 3)) {
    throw new Error("Daily Insights article must include a practical list with at least three items.");
  }
  if (!article.body.some((section) => section.type === "callout" && section.content.length >= 40)) {
    throw new Error("Daily Insights article must include one substantive reader callout.");
  }
  if (existingTitles.some((title) => titleKey(title) === titleKey(article.title))) {
    throw new Error("Daily Insights article duplicates an existing title.");
  }
  return article;
}

function articlePrompt(topic: InsightTopic, businessDate: string): string {
  return `Write one original, useful JRWorks Technical Solutions Insights article for ${businessDate}.

Audience: ${topic.audience}.
Primary search intent: ${topic.focusKeyword}.
Reader question: ${topic.readerQuestion}
Decision context: ${topic.decisionContext}
Relevant JRWorks service: ${topic.relatedService} at ${topic.relatedRoute}.

This is people-first editorial content, not a sales page. It must help a reader make a better planning decision even if they never contact JRWorks. Use a direct, practical, confident editorial voice. Explain a clear framework, practical steps, common tradeoffs, and a useful next step. Write fresh language specific to this audience and topic. Do not write about unrelated commercial automation, restaurants, private lead generation, or generic AI trends.

Factual and brand guardrails:
- Do not claim JRWorks has audited, assessed, reviewed, delivered, or achieved a result for any unnamed or named client.
- Do not invent metrics, percentages, savings, timelines, client names, endorsements, public-sector contracts, certifications, legal conclusions, or compliance guarantees.
- Use scope-accurate accessibility language only: accessibility review, document remediation, Section 508 support, and WCAG-aware design. Never say fully compliant or certified.
- Refer to the agency, when relevant, as JRWorks Technical Solutions LLC, an SBA HUBZone Certified full-service agency. Do not use Texas HUB, HUB certified, Black-owned, minority-owned, sole proprietor, freelancer, or subcontractor language.
- Do not use em dashes or double dashes.
- Do not cite sources you did not verify. This should be evergreen professional guidance, not a summary of current news or regulations.
- Do not use markdown, HTML, URLs, or keyword stuffing.

Return JSON only, matching the required schema. The body must be 900 to 1,400 words total and include at least four heading sections, several explanatory paragraphs, one list with at least three actionable items, and one concise callout. Each section object always needs type, content, and items. Use an empty content string for a list and an empty items array for all non-list sections.`;
}

export type DailyInsightResult = {
  businessDate: string;
  status: "published" | "scheduled" | "already_published";
  slug?: string;
  title?: string;
};

export async function generateAndPublishDailyInsight(
  now = new Date(),
  scheduledPublishAt = now
): Promise<DailyInsightResult> {
  if (!contentAutomationEnabled()) throw new Error("Content automation is disabled.");
  const contentModel = insightsLLMModel();
  const businessDate = chicagoBusinessDate(scheduledPublishAt);
  const claimed = await claimDailyInsightPublication(businessDate);
  if (!claimed) return { businessDate, status: "already_published" };

  try {
    const available = await listLLMModels();
    if (!available.data.some((model) => model.id === contentModel)) {
      throw new Error(`${contentModel} is not available from the configured LLM provider.`);
    }

    const existing = await getAllStoredInsightsArticles();
    const topic = topicForDate(businessDate);
    const response = await invokeLLM({
      model: contentModel,
      messages: [
        {
          role: "system",
          content:
            "You are a senior public-sector communications editor. Produce only the requested JSON. Accuracy, restraint, reader usefulness, and supportable language are mandatory.",
        },
        { role: "user", content: articlePrompt(topic, businessDate) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "jrworks_daily_insight",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              title: { type: "string" },
              category: { type: "string", enum: [...SEARCH_FOCUSED_INSIGHT_CATEGORIES] },
              excerpt: { type: "string" },
              body: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    type: {
                      type: "string",
                      enum: ["heading", "subheading", "paragraph", "list", "callout"],
                    },
                    content: { type: "string" },
                    items: { type: "array", items: { type: "string" } },
                  },
                  required: ["type", "content", "items"],
                },
              },
            },
            required: ["title", "category", "excerpt", "body"],
          },
        },
      },
    });

    const rawContent = response.choices[0]?.message.content;
    if (typeof rawContent !== "string" || !rawContent.trim()) {
      throw new Error("Daily Insights model returned no structured article content.");
    }

    const article = validateGeneratedInsightArticle(
      JSON.parse(rawContent),
      existing.map((item) => item.title)
    );
    const slug = slugify(article.title);
    if (!slug) throw new Error("Daily Insights article generated an invalid title slug.");
    if (existing.some((item) => item.slug === slug)) {
      throw new Error("Daily Insights article generated a duplicate slug.");
    }

    const words = wordCount(textFromBody(article.body));
    const readTime = `${Math.max(4, Math.ceil(words / 220))} min read`;
    await insertInsightsArticle({
      slug,
      title: article.title.trim(),
      category: article.category,
      excerpt: article.excerpt.trim(),
      body: JSON.stringify(article.body),
      readTime,
      featured: 0,
      publishedAt: scheduledPublishAt,
    });
    const isLive = scheduledPublishAt <= new Date();
    await markDailyInsightPublication(businessDate, {
      status: isLive ? "published" : "scheduled",
      articleSlug: slug,
      errorMessage: null,
    });

    // Success alerts are consolidated by the weekly Insights digest.
    // Keep the durable article and publication ledger as the source of truth.

    return {
      businessDate,
      status: isLive ? "published" : "scheduled",
      slug,
      title: article.title,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await markDailyInsightPublication(businessDate, {
      status: "failed",
      errorMessage: message.slice(0, 4_000),
    });
    throw error;
  }
}

export type InsightsBatchResult = {
  startDate: string;
  scheduled: DailyInsightResult[];
};

/** Generate fourteen dated posts on Tuesday; articles become public one at a time. */
export async function generateTwoWeekInsightsBatch(now = new Date()): Promise<InsightsBatchResult> {
  const startDate = chicagoBusinessDate(now);
  const scheduled: DailyInsightResult[] = [];
  for (const businessDate of twoWeekBatchDates(startDate)) {
    scheduled.push(await generateAndPublishDailyInsight(now, centralPublicationTime(businessDate)));
  }
  return { startDate, scheduled };
}

/** External scheduler endpoint. This application never registers recurring jobs. */
export async function insightsBatchHandler(req: Request, res: Response) {
  if (!verifySchedulerRequest(req)) {
    return res.status(403).json({ error: "scheduler-only endpoint or content automation disabled" });
  }
  try {
    const result = await generateTwoWeekInsightsBatch();
    return res.status(200).json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[dailyInsights] Publishing failed:", message);
    return res.status(500).json({
      error: message,
      context: { url: req.url },
      timestamp: new Date().toISOString(),
    });
  }
}
