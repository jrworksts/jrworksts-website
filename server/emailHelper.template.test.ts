import { describe, expect, it } from "vitest";
import { buildSubmissionNotificationEmail, safeHttpUrl } from "./emailHelper";

describe("submission notification email", () => {
  const email = buildSubmissionNotificationEmail({
    subject: "Capability Briefing Request from Alex Rivera",
    eyebrow: "Public-purpose inquiry",
    heading: "Capability Briefing Request",
    requesterName: "Alex Rivera",
    requesterEmail: "alex@example.gov",
    fields: [
      { label: "Organization", value: "Example Public Agency" },
      { label: "Email", value: "alex@example.gov", href: "mailto:alex%40example.gov" },
      { label: "Website", value: "https://example.gov", href: "https://example.gov/" },
    ],
    messageLabel: "Request details",
    message: "Please share <current> capabilities\nand availability.",
  });

  it("renders a branded, readable HTML notification", () => {
    expect(email.subject).toBe("Capability Briefing Request from Alex Rivera");
    expect(email.html).toContain("New website submission");
    expect(email.html).toContain("JRWorks TS");
    expect(email.html).toContain("Capability Briefing Request");
    expect(email.html).toContain("Example Public Agency");
    expect(email.html).toContain("Reply to Alex Rivera");
    expect(email.html).toContain("background:#E8AE2D");
  });

  it("escapes user-provided HTML and preserves a plain-text fallback", () => {
    expect(email.html).toContain("Please share &lt;current&gt; capabilities<br />");
    expect(email.html).not.toContain("Please share <current> capabilities");
    expect(email.text).toContain("Please share <current> capabilities");
    expect(email.text).toContain("Request details:");
  });

  it("allows only HTTP and HTTPS website links", () => {
    expect(safeHttpUrl("https://example.gov")).toBe("https://example.gov/");
    expect(safeHttpUrl("http://example.gov/path")).toBe("http://example.gov/path");
    expect(safeHttpUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeHttpUrl("")).toBeUndefined();
  });
});
