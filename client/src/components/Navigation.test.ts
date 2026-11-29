import { describe, expect, it } from "vitest";
import { isActive, primaryNavigation } from "./Navigation";

describe("public-sector navigation", () => {
  it("includes the approved primary information architecture", () => {
    expect(primaryNavigation).toEqual([
      { href: "/capabilities", label: "Capabilities" },
      { href: "/who-we-serve", label: "Who We Serve" },
      { href: "/past-performance", label: "Past Performance" },
      { href: "/contracting", label: "Contracting" },
      { href: "/insights", label: "Insights" },
      { href: "/about", label: "About JRWorks" },
      { href: "/contact", label: "Contact" },
    ]);
  });

  it("keeps parent navigation active for nested public-sector paths", () => {
    expect(isActive("/capabilities#accessibility", "/capabilities")).toBe(true);
    expect(isActive("/contact?request=accessibility", "/contact")).toBe(true);
    expect(isActive("/past-performance", "/contracting")).toBe(false);
  });
});
