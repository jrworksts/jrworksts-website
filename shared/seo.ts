export const SITE_NAME = "JRWorks Technical Solutions";
export const SITE_URL = "https://jrworksts.com";
export const SITE_DESCRIPTION =
  "JRWorks Technical Solutions LLC is an SBA HUBZone Certified full-service agency helping public agencies, higher education, destination organizations, and mission-led programs communicate clearly, improve digital access, and deliver measurable results.";
export const DEFAULT_OG_IMAGE = "/assets/jrworks-public-purpose-social-card_75fe4c96.png";

export const SEARCH_FOCUSED_INSIGHT_CATEGORIES = [
  "Public Communication",
  "Digital Accessibility",
  "Program Engagement",
  "Digital Modernization",
  "Audience Research",
  "Higher Education",
  "Destination Experience",
  "Community Programs",
  "Government Teaming",
] as const;

export type SearchFocusedInsightCategory =
  (typeof SEARCH_FOCUSED_INSIGHT_CATEGORIES)[number];

export function isSearchFocusedInsightCategory(category: string): boolean {
  return (SEARCH_FOCUSED_INSIGHT_CATEGORIES as readonly string[]).includes(category);
}
