/**
 * Opt-in SMTP integration check; deliberately excluded from `pnpm test`.
 * Validates that Gmail SMTP credentials are configured and can authenticate.
 * Uses nodemailer's verify() which tests the connection without sending a real email.
 */

import { describe, it, expect } from "vitest";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

describe("Gmail SMTP credentials", () => {
  it("should have GMAIL_USER and GMAIL_APP_PASSWORD set", () => {
    expect(process.env.GMAIL_USER).toBeTruthy();
    expect(process.env.GMAIL_APP_PASSWORD).toBeTruthy();
  });

  it("should successfully authenticate with Gmail SMTP", async () => {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;

    expect(user).toBeTruthy();
    expect(pass).toBeTruthy();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    // verify() tests the SMTP connection and auth without sending an email
    await expect(transporter.verify()).resolves.toBe(true);
  }, 15000); // 15s timeout for network call
});
