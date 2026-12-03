import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { clearSession, checkLoginRateLimit, canLogin, originAllowed, setSession, verifyPassword } from "./runtime/auth";
import { publicProcedure, protectedProcedure, router } from "./runtime/trpc";
import { ENV } from "./runtime/env";
import { TRPCError } from "@trpc/server";
import { getAllInsightsArticles, getInsightsArticleBySlug, insertBottleneckAssessment, getAllBottleneckAssessments, getOutreachDashboardData, insertContactInquiry, insertTradeInquiry } from "./db";
import { safeHttpUrl, sendSubmissionNotificationEmail } from "./emailHelper";
import { checkSubmitRateLimit, spamReason } from "./runtime/spamGuard";

/** Forms are stored only when a database is configured; otherwise the owner email is the record. */
const databaseConfigured = () => Boolean(process.env.DATABASE_URL?.trim());

/** Hidden honeypot field and form-open time sent by every public form. */
const spamFields = {
  companyFax: z.string().max(500).optional().default(""),
  startedAt: z.number().optional(),
};

type RequestLike = { ip?: string; socket?: { remoteAddress?: string } };

/**
 * Rate-limits public forms per address and checks whether a submission looks automated.
 * Returns null for a normal submission, or the reason it was caught.
 * Honeypot hits are near-certain bots and are dropped silently. Other reasons
 * ("too-fast", "gibberish") can catch a real person, so those are still emailed
 * to the owner with a flagged subject instead of being discarded.
 */
function spamCheck(
  form: string,
  req: RequestLike,
  input: { companyFax?: string; startedAt?: number },
  nameFields: string[],
  textFields: string[],
): string | null {
  const key = req.ip || req.socket?.remoteAddress || "unknown";
  if (!checkSubmitRateLimit(key)) {
    console.warn(`[spam-guard] rate-limited ${form} submission`);
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many submissions. Please wait a few minutes or email jwells@jrworksts.com directly.",
    });
  }
  const reason = spamReason({ honeypot: input.companyFax, startedAt: input.startedAt, nameFields, textFields });
  if (!reason) return null;
  console.warn(
    reason === "honeypot"
      ? `[spam-guard] dropped ${form} submission (honeypot)`
      : `[spam-guard] caught ${form} submission (${reason}), emailed to owner for review`,
  );
  return reason;
}

/** Subject for a caught submission, so the owner can spot it in the inbox. */
function flagSubject(subject: string, caught: string | null): string {
  return caught ? `[Spam filter caught – ${caught}] ${subject}` : subject;
}

/** What a dropped or caught submission returns, so bots see an ordinary success. */
const quietSuccess = { success: true, notified: true, id: null } as const;

/** Without storage, an undelivered email would silently lose the submission, so surface an error instead. */
function requireRecorded(id: number | null, notified: boolean) {
  if (id === null && !notified)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "We could not send your request right now. Please email jwells@jrworksts.com directly.",
    });
}

export const appRouter = router({
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    login: publicProcedure.input(z.object({ email: z.string().email().max(254), password: z.string().min(1).max(1024) })).mutation(async ({ ctx, input }) => {
      if (!canLogin() || !originAllowed(ctx.req)) throw new TRPCError({ code: "UNAUTHORIZED", message: "Login is not available" });
      const key = ctx.req.ip || ctx.req.socket?.remoteAddress || "unknown";
      if (!checkLoginRateLimit(key)) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many login attempts" });
      const passwordValid = await verifyPassword(input.password, ENV.adminPasswordHash);
      const valid = input.email.toLowerCase() === ENV.adminEmail.toLowerCase() && passwordValid;
      if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
      const { makeAdminUser } = await import("./runtime/auth");
      setSession(ctx.res, ctx.req, makeAdminUser());
      return { success: true } as const;
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      clearSession(ctx.res, ctx.req);
      return {
        success: true,
      } as const;
    }),
  }),

  insights: router({
    /** List all DB-published articles, newest first. */
    list: publicProcedure.query(async () => {
      const articles = await getAllInsightsArticles();
      return articles.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        category: a.category,
        excerpt: a.excerpt,
        readTime: a.readTime,
        featured: a.featured === 1,
        publishedAt: a.publishedAt,
      }));
    }),
    /** Get a single article by slug. */
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const article = await getInsightsArticleBySlug(input.slug);
        if (!article) return null;
        return {
          ...article,
          featured: article.featured === 1,
          body: JSON.parse(article.body) as unknown[],
        };
      }),
  }),

  bottleneckCheck: router({
    /** Submit a Bottleneck Check™ assessment intake form. */
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          company: z.string().min(1, "Company is required"),
          email: z.string().email("Valid email is required"),
          phone: z.string().optional().default(""),
          website: z.string().optional().default(""),
          industry: z.string().optional().default(""),
          teamSize: z.string().optional().default(""),
          salesIssues: z.array(z.string()).optional().default([]),
          followUpIssues: z.array(z.string()).optional().default([]),
          operationsIssues: z.array(z.string()).optional().default([]),
          technologyIssues: z.array(z.string()).optional().default([]),
          marketingIssues: z.array(z.string()).optional().default([]),
          dataIssues: z.array(z.string()).optional().default([]),
          ownerDependencyIssues: z.array(z.string()).optional().default([]),
          biggestChallenge: z.string().optional().default(""),
          desiredOutcome: z.string().optional().default(""),
          ...spamFields,
        })
      )
      .mutation(async ({ ctx, input }) => {
        const caught = spamCheck("bottleneck", ctx.req, input, [input.name, input.company], [input.biggestChallenge, input.desiredOutcome, input.industry]);
        if (caught === "honeypot") return quietSuccess;
        const id = !caught && databaseConfigured() ? await insertBottleneckAssessment({
          name: input.name,
          company: input.company,
          email: input.email,
          phone: input.phone || null,
          website: input.website || null,
          industry: input.industry || null,
          teamSize: input.teamSize || null,
          salesIssues: JSON.stringify(input.salesIssues),
          followUpIssues: JSON.stringify(input.followUpIssues),
          operationsIssues: JSON.stringify(input.operationsIssues),
          technologyIssues: JSON.stringify(input.technologyIssues),
          marketingIssues: JSON.stringify(input.marketingIssues),
          dataIssues: JSON.stringify(input.dataIssues),
          ownerDependencyIssues: JSON.stringify(input.ownerDependencyIssues),
          biggestChallenge: input.biggestChallenge || null,
          desiredOutcome: input.desiredOutcome || null,
        }) : null;

        const notified = await sendSubmissionNotificationEmail({
          subject: flagSubject(`New Bottleneck Check Submission from ${input.name}`, caught),
          eyebrow: "Commercial services inquiry",
          heading: "New Bottleneck Check Submission",
          requesterName: input.name,
          requesterEmail: input.email,
          fields: [
            { label: "Name", value: input.name },
            { label: "Company", value: input.company },
            { label: "Email", value: input.email, href: `mailto:${encodeURIComponent(input.email)}` },
            { label: "Phone", value: input.phone || "Not provided", href: input.phone ? `tel:${input.phone.replace(/[^+\d]/g, "")}` : undefined },
            { label: "Website", value: input.website || "Not provided", href: safeHttpUrl(input.website) },
            { label: "Industry", value: input.industry || "Not provided" },
            { label: "Team size", value: input.teamSize || "Not provided" },
            { label: "Sales issues", value: input.salesIssues.join(", ") || "None selected" },
            { label: "Follow-up issues", value: input.followUpIssues.join(", ") || "None selected" },
            { label: "Operations issues", value: input.operationsIssues.join(", ") || "None selected" },
            { label: "Technology issues", value: input.technologyIssues.join(", ") || "None selected" },
            { label: "Marketing issues", value: input.marketingIssues.join(", ") || "None selected" },
            { label: "Data issues", value: input.dataIssues.join(", ") || "None selected" },
            { label: "Owner dependency issues", value: input.ownerDependencyIssues.join(", ") || "None selected" },
          ],
          messageLabel: "Assessment priorities",
          message: [
            input.biggestChallenge ? `Biggest challenge: ${input.biggestChallenge}` : "Biggest challenge: Not provided",
            input.desiredOutcome ? `Desired outcome: ${input.desiredOutcome}` : "Desired outcome: Not provided",
          ].join("\n\n"),
        });

        if (caught) return quietSuccess;
        requireRecorded(id, notified);
        return { success: true, notified, id };
      }),
  }),

  admin: router({
    /** List all Bottleneck Check\u2122 submissions (admin only). */
    listAssessments: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      const rows = await getAllBottleneckAssessments();
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        company: r.company,
        email: r.email,
        phone: r.phone,
        website: r.website,
        industry: r.industry,
        teamSize: r.teamSize,
        salesIssues: r.salesIssues ? (JSON.parse(r.salesIssues) as string[]) : [],
        followUpIssues: r.followUpIssues ? (JSON.parse(r.followUpIssues) as string[]) : [],
        operationsIssues: r.operationsIssues ? (JSON.parse(r.operationsIssues) as string[]) : [],
        technologyIssues: r.technologyIssues ? (JSON.parse(r.technologyIssues) as string[]) : [],
        marketingIssues: r.marketingIssues ? (JSON.parse(r.marketingIssues) as string[]) : [],
        dataIssues: r.dataIssues ? (JSON.parse(r.dataIssues) as string[]) : [],
        ownerDependencyIssues: r.ownerDependencyIssues ? (JSON.parse(r.ownerDependencyIssues) as string[]) : [],
        biggestChallenge: r.biggestChallenge,
        desiredOutcome: r.desiredOutcome,
        submittedAt: r.submittedAt,
      }));
    }),
    outreachDashboard: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      return getOutreachDashboardData();
    }),
  }),

  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Name is required"),
          email: z.string().email("Valid email is required"),
          requestType: z.enum(["capabilities", "briefing", "accessibility", "project", "teaming"]).optional().default("project"),
          organization: z.string().optional().default(""),
          organizationType: z.string().optional().default(""),
          phone: z.string().optional().default(""),
          website: z.string().optional().default(""),
          procurementReference: z.string().optional().default(""),
          workstream: z.string().optional().default(""),
          timing: z.string().optional().default(""),
          message: z.string().optional().default(""),
          // Legacy fields allow existing contact flows to continue while the new form rolls out.
          company: z.string().optional().default(""),
          challenge: z.string().optional().default(""),
          budget: z.string().optional().default(""),
          timeline: z.string().optional().default(""),
          ...spamFields,
        })
      )
      .mutation(async ({ ctx, input }) => {
        const caught = spamCheck("contact", ctx.req, input, [input.name, input.organization || input.company], [input.message || input.challenge, input.procurementReference]);
        if (caught === "honeypot") return quietSuccess;
        const message = input.message || input.challenge;
        if (!message.trim()) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Please describe your request." });
        }
        const organization = input.organization || input.company;
        const timing = input.timing || input.timeline;
        const requestLabels = {
          capabilities: "Capabilities Statement Request",
          briefing: "Capability Briefing Request",
          accessibility: "Accessibility Review Request",
          project: "Communications or Digital Project Inquiry",
          teaming: "Teaming Opportunity Inquiry",
        } as const;

        const id = !caught && databaseConfigured() ? await insertContactInquiry({
          requestType: input.requestType,
          name: input.name,
          organization: organization || null,
          organizationType: input.organizationType || null,
          email: input.email,
          phone: input.phone || null,
          website: input.website || null,
          procurementReference: input.procurementReference || null,
          workstream: input.workstream || null,
          timing: timing || null,
          message,
        }) : null;

        const notified = await sendSubmissionNotificationEmail({
          subject: flagSubject(`${requestLabels[input.requestType]} from ${input.name}`, caught),
          eyebrow: "Public-purpose inquiry",
          heading: requestLabels[input.requestType],
          requesterName: input.name,
          requesterEmail: input.email,
          fields: [
            { label: "Name", value: input.name },
            { label: "Organization", value: organization || "Not provided" },
            { label: "Organization type", value: input.organizationType || "Not provided" },
            { label: "Email", value: input.email, href: `mailto:${encodeURIComponent(input.email)}` },
            { label: "Phone", value: input.phone || "Not provided", href: input.phone ? `tel:${input.phone.replace(/[^+\d]/g, "")}` : undefined },
            { label: "Website", value: input.website || "Not provided", href: safeHttpUrl(input.website) },
            { label: "Procurement or solicitation reference", value: input.procurementReference || "Not provided" },
            { label: "Workstream", value: input.workstream || "Not provided" },
            { label: "Timing", value: timing || "Not specified" },
          ],
          messageLabel: "Request details",
          message,
        });

        if (caught) return quietSuccess;
        requireRecorded(id, notified);
        return { success: true, notified, id };
      }),
  }),

  trade: router({
    /** Submit a buyer sourcing request or supplier partnership inquiry. */
    submit: publicProcedure
      .input(
        z.object({
          inquiryType: z.enum(["buyer", "supplier"]),
          company: z.string().min(1, "Company name is required"),
          contactName: z.string().min(1, "Contact name is required"),
          businessEmail: z.string().email("A valid business email is required"),
          phone: z.string().optional().default(""),
          country: z.string().min(1, "Country is required"),
          website: z.string().optional().default(""),
          productCommodity: z.string().min(1, "Product or commodity is required"),
          estimatedQuantity: z.string().optional().default(""),
          specifications: z.string().optional().default(""),
          destinationMarket: z.string().optional().default(""),
          targetDeliveryWindow: z.string().optional().default(""),
          supplyCapacity: z.string().optional().default(""),
          currentExportMarkets: z.string().optional().default(""),
          certifications: z.string().optional().default(""),
          targetMarkets: z.string().optional().default(""),
          additionalInformation: z.string().optional().default(""),
          ...spamFields,
        })
      )
      .mutation(async ({ ctx, input }) => {
        const caught = spamCheck("trade", ctx.req, input, [input.contactName, input.company], [input.productCommodity, input.specifications, input.additionalInformation]);
        if (caught === "honeypot") return quietSuccess;
        const isBuyer = input.inquiryType === "buyer";
        const inquiryLabel = isBuyer ? "Buyer Sourcing Request" : "Supplier Partnership Inquiry";
        const id = !caught && databaseConfigured() ? await insertTradeInquiry({
          inquiryType: input.inquiryType,
          company: input.company,
          contactName: input.contactName,
          businessEmail: input.businessEmail,
          phone: input.phone || null,
          country: input.country,
          website: input.website || null,
          productCommodity: input.productCommodity || null,
          estimatedQuantity: input.estimatedQuantity || null,
          specifications: input.specifications || null,
          destinationMarket: input.destinationMarket || null,
          targetDeliveryWindow: input.targetDeliveryWindow || null,
          supplyCapacity: input.supplyCapacity || null,
          currentExportMarkets: input.currentExportMarkets || null,
          certifications: input.certifications || null,
          targetMarkets: input.targetMarkets || null,
          additionalInformation: input.additionalInformation || null,
        }) : null;

        const fields = isBuyer
          ? [
              ["Company", input.company],
              ["Contact name", input.contactName],
              ["Business email", input.businessEmail],
              ["Phone", input.phone || "Not provided"],
              ["Country", input.country],
              ["Product or commodity", input.productCommodity],
              ["Estimated quantity", input.estimatedQuantity || "Not provided"],
              ["Specifications", input.specifications || "Not provided"],
              ["Destination or market", input.destinationMarket || "Not provided"],
              ["Target delivery window", input.targetDeliveryWindow || "Not provided"],
            ]
          : [
              ["Company", input.company],
              ["Contact name", input.contactName],
              ["Business email", input.businessEmail],
              ["Phone", input.phone || "Not provided"],
              ["Country", input.country],
              ["Website", input.website || "Not provided"],
              ["Products", input.productCommodity],
              ["Production or supply capacity", input.supplyCapacity || "Not provided"],
              ["Current export markets", input.currentExportMarkets || "Not provided"],
              ["Certifications", input.certifications || "Not provided"],
              ["Markets seeking to enter", input.targetMarkets || "Not provided"],
            ];
        const notified = await sendSubmissionNotificationEmail({
          subject: flagSubject(`${inquiryLabel} from ${input.contactName}`, caught),
          eyebrow: "Global trade and commodities inquiry",
          heading: inquiryLabel,
          requesterName: input.contactName,
          requesterEmail: input.businessEmail,
          fields: fields.map(([label, value]) => ({
            label,
            value,
            href: label === "Business email" ? `mailto:${encodeURIComponent(input.businessEmail)}` : label === "Phone" && input.phone ? `tel:${input.phone.replace(/[^+\d]/g, "")}` : label === "Website" ? safeHttpUrl(input.website) : undefined,
          })),
          messageLabel: "Additional information",
          message: input.additionalInformation || "Not provided",
        });

        if (caught) return quietSuccess;
        requireRecorded(id, notified);
        return { success: true, notified, id };
      }),
  }),
});

export type AppRouter = typeof appRouter;
