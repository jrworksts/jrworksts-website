import { describe, expect, it } from "vitest";
import {
  INSIGHT_TOPIC_ROTATION,
  centralPublicationTime,
  topicForDate,
  twoWeekBatchDates,
  validateGeneratedInsightArticle,
} from "./dailyInsights";

const body = [
  { type: "heading", content: "Start with the public task", items: [] },
  { type: "paragraph", content: "A public-facing project begins with the decisions a resident, learner, visitor, or program participant must make. Teams get better results when they map those questions before they select channels or production tasks. The work should identify what people need to understand, the action they should be able to take, and the barriers that prevent progress. This planning step supports clearer content, better service design, and a more useful delivery sequence.", items: [] },
  { type: "heading", content: "Clarify the information path", items: [] },
  { type: "paragraph", content: "Useful public communication connects the first question to the next useful action. It considers the source of the information, the owner of each update, and the way a visitor can recover when a page or document does not answer the question. This creates an operating model rather than a collection of individual pages and posts. It also gives program teams a durable standard for future updates.", items: [] },
  { type: "heading", content: "Use a practical review sequence", items: [] },
  { type: "list", content: "", items: ["List the questions people ask before they act.", "Identify the page, document, or channel where each answer should live.", "Assign an owner and review date for material public information."] },
  { type: "paragraph", content: "A short sequence is easier to use when it has clear ownership. The team should document what is in scope, what requires a later decision, and how stakeholder feedback will inform the next version. This prevents a launch from becoming the end of the work and gives leaders a way to discuss priorities using observable evidence rather than opinion alone.", items: [] },
  { type: "heading", content: "Build accessibility into the work", items: [] },
  { type: "paragraph", content: "An accessibility review can help teams notice barriers in webpages, PDF files, and content practices. The goal is to prioritize practical remediation and create clearer habits for future publishing. Section 508 support and WCAG-aware design should be described accurately according to the agreed scope, review method, and documented findings.", items: [] },
  { type: "callout", content: "A good public-facing content plan makes the next action clear, gives staff a manageable operating model, and creates an evidence trail for the decisions that follow.", items: [] },
  { type: "heading", content: "Create a useful handoff", items: [] },
  { type: "paragraph", content: "The final step is to make the approach usable by the people who will maintain it. Provide a decision log, content ownership, a measurement plan, and a short list of improvements for the next cycle. This lets an organization carry the work forward with more confidence and more consistent public information. It also makes future modernization projects easier to scope because the baseline and the desired user outcome are documented.", items: [] },
  { type: "paragraph", content: "Teams can begin with one pathway and use what they learn to improve the next one. Keeping the work grounded in a real user need helps a program avoid spending time on activity that does not improve understanding, access, or participation. The result should be a useful experience for the people the program is intended to serve and a more manageable delivery responsibility for the team that owns it.", items: [] },
];

const additionalContext = Array.from(
  { length: 6 },
  () =>
    "A useful planning process also gives teams a way to test assumptions before they commit significant resources. They can listen for repeated questions, observe where people abandon a task, and compare the intended information path with the experience a visitor actually has. Each finding should connect to a practical ownership decision, a manageable content change, or a clearly defined future work item. This approach makes improvement easier to sustain because it connects communication choices to user needs, staff capacity, and the operating reality of the program."
).join(" ");

const substantiveBody = [
  ...body,
  { type: "paragraph", content: additionalContext, items: [] },
];

const validArticle = {
  title: "How Public Teams Can Plan a More Useful Digital Information Path",
  category: "Digital Accessibility",
  excerpt: "A practical framework for public teams that need to connect user questions, accessible content, clear ownership, and a sustainable improvement sequence.",
  body: substantiveBody,
};

describe("scheduled Insights quality gate", () => {
  it("accepts a substantive, practical, scoped public-sector article", () => {
    expect(validateGeneratedInsightArticle(validArticle)).toEqual(validArticle);
  });

  it("rejects unsupported claims and prohibited dash styles", () => {
    expect(() =>
      validateGeneratedInsightArticle({
        ...validArticle,
        body: [...substantiveBody, { type: "paragraph", content: "We guarantee full compliance for every project.", items: [] }],
      })
    ).toThrow(/Unsupported|em dashes/i);
  });

  it("rotates only through current public-sector target clusters", () => {
    expect(INSIGHT_TOPIC_ROTATION.map((topic) => topic.category)).toContain("Government Teaming");
    expect(topicForDate("2026-10-31")).toHaveProperty("focusKeyword");
    expect(topicForDate("2026-10-31").category).not.toBe("AI");
  });

  it("resolves each 9 AM Central publication independently across DST changes", () => {
    expect(centralPublicationTime("2026-03-07").toISOString()).toBe("2026-03-07T15:00:00.000Z");
    expect(centralPublicationTime("2026-03-08").toISOString()).toBe("2026-03-08T14:00:00.000Z");
    expect(centralPublicationTime("2026-10-31").toISOString()).toBe("2026-10-31T14:00:00.000Z");
    expect(centralPublicationTime("2026-11-01").toISOString()).toBe("2026-11-01T15:00:00.000Z");
  });

  it("creates a complete fourteen-day queue with a Central-time morning publication window", () => {
    const dates = twoWeekBatchDates("2026-11-03");
    expect(dates).toHaveLength(14);
    expect(dates[0]).toBe("2026-11-03");
    expect(dates[13]).toBe("2026-11-16");
    expect(centralPublicationTime("2026-11-03").toISOString()).toBe("2026-11-03T15:00:00.000Z");
  });
});
