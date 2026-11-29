import { describe, expect, it } from "vitest";
import { capabilityStatements, getCapabilityStatement } from "./capabilityStatements";

describe("capability statements", () => {
  it("provides a dedicated procurement-ready statement for every published workstream", () => {
    expect(capabilityStatements).toHaveLength(6);
    expect(capabilityStatements.map((statement) => statement.path)).toEqual([
      "/capability-statements/communications",
      "/capability-statements/digital-modernization",
      "/capability-statements/accessibility",
      "/capability-statements/research",
      "/capability-statements/engagement",
      "/capability-statements/place",
    ]);

    for (const statement of capabilityStatements) {
      expect(statement.audience.length).toBeGreaterThan(40);
      expect(statement.deliveryContext.length).toBeGreaterThan(40);
      expect(statement.deliverables.length).toBeGreaterThan(0);
      expect(statement.naics.length).toBeGreaterThan(0);
      expect(statement.documentUrl).toMatch(/^\/assets\/JRWorks_.+_Capability_Statement_[a-z0-9]+\.pdf$/);
    }
  });

  it("finds a statement by its public route identifier and rejects an unknown route", () => {
    expect(getCapabilityStatement("accessibility")?.label).toBe("Digital Accessibility and Document Compliance");
    expect(getCapabilityStatement("not-a-statement")).toBeUndefined();
  });
});
