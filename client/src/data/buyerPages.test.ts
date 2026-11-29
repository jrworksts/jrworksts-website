import { describe, expect, it } from "vitest";
import { buyerPages } from "./buyerPages";

describe("buyer landing pages", () => {
  it("defines the three focused public-sector buyer paths", () => {
    expect(Object.keys(buyerPages)).toEqual(["public-agencies", "higher-education", "government-teaming"]);
    expect(buyerPages["public-agencies"].path).toBe("/public-agencies");
    expect(buyerPages["higher-education"].path).toBe("/higher-education");
    expect(buyerPages["government-teaming"].path).toBe("/government-teaming");
  });

  it("keeps a distinct CTA and substantive delivery path on every buyer page", () => {
    Object.values(buyerPages).forEach((page) => {
      expect(page.primaryCta.href).toMatch(/^\/(?:contact\?request=|capability-statements(?:\/|$))/);
      expect(page.primaryCta.href).not.toBe(page.secondaryCta.href);
      expect(page.focusCards).toHaveLength(4);
      expect(page.deliverySteps).toHaveLength(4);
      expect(page.readinessItems.length).toBeGreaterThanOrEqual(3);
      expect(page.seoTitle).not.toMatch(/Texas HUB|HUB certified/i);
    });
  });
});
