import { beforeEach, describe, expect, it } from "vitest";
import { MIN_FILL_MS, checkSubmitRateLimit, gibberishScore, resetSubmitRateLimit, spamReason } from "./spamGuard";

describe("spamReason", () => {
  const now = 1_800_000_000_000;

  it("lets a normal human submission through", () => {
    expect(
      spamReason({
        startedAt: now - 60_000,
        now,
        nameFields: ["Maria Gonzalez", "Corpus Christi ISD"],
        textFields: ["We need a recruitment campaign for bus drivers this spring.", "RFQ 27-014"],
      }),
    ).toBeNull();
  });

  it("drops submissions that fill the honeypot", () => {
    expect(spamReason({ honeypot: "555-1212", startedAt: now - 60_000, now, nameFields: ["Ann Lee"], textFields: ["Hello"] })).toBe("honeypot");
  });

  it("drops submissions sent too quickly after the form opened", () => {
    expect(spamReason({ startedAt: now - (MIN_FILL_MS - 500), now, nameFields: ["Ann Lee"], textFields: ["Hello"] })).toBe("too-fast");
  });

  it("does not block when the form-open time is missing", () => {
    expect(spamReason({ now, nameFields: ["Ann Lee"], textFields: ["Hello"] })).toBeNull();
  });

  it("drops the random-letter submissions seen on Dec 3, 2026", () => {
    expect(
      spamReason({
        now,
        nameFields: ["Wrlk Ysbvxim", "Aeppcjlbyp LLC"],
        textFields: ["RxuMXjBpaloJkgXkYvUt", "GdgniFNdMtQZzWzkJwMKU"],
      }),
    ).toBe("gibberish");
    expect(spamReason({ now, nameFields: ["DxRVgMwpimOEifsDKPIvlX"], textFields: ["MkowNYFOYPPnQVucwHf"] })).toBe("gibberish");
  });

  it("does not flag ordinary names and CamelCase product names", () => {
    expect(gibberishScore(["Lynn Schmidt", "Nguyen Tran"], ["PowerSchool integration", "SharePoint and OneDrive"])).toBe(0);
  });
});

describe("checkSubmitRateLimit", () => {
  beforeEach(() => resetSubmitRateLimit());

  it("allows five submissions per address in ten minutes, then blocks", () => {
    const now = 1_800_000_000_000;
    for (let i = 0; i < 5; i++) expect(checkSubmitRateLimit("1.2.3.4", now)).toBe(true);
    expect(checkSubmitRateLimit("1.2.3.4", now)).toBe(false);
    expect(checkSubmitRateLimit("5.6.7.8", now)).toBe(true);
    expect(checkSubmitRateLimit("1.2.3.4", now + 10 * 60 * 1000 + 1)).toBe(true);
  });
});
