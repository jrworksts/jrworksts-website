import { describe, expect, it } from "vitest";
import { credentials, inquiryTypes, selectedExperience } from "./publicAgency";

describe("public inquiry routes", () => {
  it("exposes complete labels and descriptions for every public contact path", () => {
    expect(Object.keys(inquiryTypes)).toEqual([
      "capabilities",
      "briefing",
      "accessibility",
      "project",
      "teaming",
    ]);

    Object.values(inquiryTypes).forEach((inquiry) => {
      expect(inquiry.label.length).toBeGreaterThan(5);
      expect(inquiry.shortLabel.length).toBeGreaterThan(3);
      expect(inquiry.description.length).toBeGreaterThan(20);
    });
  });

  it("includes the SBA HUBZone certification in agency credentials", () => {
    expect(credentials.certifications).toContain("SBA HUBZone Certified");
    expect(credentials.certifications).not.toContain(["Texas", "HUB", "Certified"].join(" "));
  });

  it("keeps public past-performance summaries tied to documented scope and verification limits", () => {
    expect(selectedExperience).toHaveLength(2);
    selectedExperience.forEach((experience) => {
      expect(experience.solution).toMatch(/Signed support documentation/i);
      expect(experience.verification).toMatch(/must be verified/i);
      expect(experience.outcome).toMatch(/does not provide a public performance metric/i);
    });
  });
});
