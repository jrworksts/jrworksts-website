/**
 * Spam guard for the public website forms.
 *
 * Blocks automated submissions without showing real visitors a CAPTCHA:
 * - a hidden "honeypot" field that people never see but form-filling bots do;
 * - a minimum time between the form opening and being submitted;
 * - a check for random-letter text (e.g. "RxuMXjBpaloJkgXkYvUt") that the bots send;
 * - a per-address limit on how many forms can be sent in a short period.
 *
 * Bot submissions are dropped quietly: the bot sees a normal success response, so it
 * has no signal to adapt to, and no notification email is sent.
 */

/** Name of the hidden field rendered by the forms. Humans leave it empty. */
export const HONEYPOT_FIELD = "companyFax";

/** Submissions faster than this after the form opened are treated as automated. */
export const MIN_FILL_MS = 3_000;

const SUBMIT_WINDOW_MS = 10 * 60 * 1000;
const SUBMIT_LIMIT = 5;
const MAX_KEYS = 10_000;
const submissions = new Map<string, { count: number; resetAt: number }>();

/** A single run of 12+ letters with several lower-to-upper case switches, like "GdgniFNdMtQZzWzkJwMKU". */
function isRandomToken(word: string): boolean {
  if (word.length < 12 || !/^[A-Za-z]+$/.test(word)) return false;
  const caseSwitches = (word.match(/[a-z][A-Z]/g) ?? []).length;
  return caseSwitches >= 3;
}

/** A name word of 4+ letters with no vowel (y counts as a vowel), like "Wrlk" or "Dnctd". */
function isVowellessWord(word: string): boolean {
  return word.length >= 4 && /^[A-Za-z]+$/.test(word) && !/[aeiouyAEIOUY]/.test(word);
}

/** Counts fields that look machine-generated. Two or more signals mark a submission as spam. */
export function gibberishScore(nameFields: string[], textFields: string[]): number {
  let score = 0;
  for (const value of [...nameFields, ...textFields]) {
    const words = value.trim().split(/\s+/).filter(Boolean);
    if (words.some(isRandomToken)) score += 1;
  }
  for (const value of nameFields) {
    const words = value.trim().split(/\s+/).filter(Boolean);
    if (words.some(isVowellessWord)) score += 1;
  }
  return score;
}

export type SpamCheckInput = {
  honeypot?: string;
  startedAt?: number;
  nameFields: string[];
  textFields: string[];
  now?: number;
};

/** Returns the reason a submission looks automated, or null if it looks human. */
export function spamReason(input: SpamCheckInput): string | null {
  const now = input.now ?? Date.now();
  if (input.honeypot && input.honeypot.trim()) return "honeypot";
  if (typeof input.startedAt === "number" && Number.isFinite(input.startedAt)) {
    const elapsed = now - input.startedAt;
    if (elapsed >= 0 && elapsed < MIN_FILL_MS) return "too-fast";
  }
  if (gibberishScore(input.nameFields, input.textFields) >= 2) return "gibberish";
  return null;
}

/** Allows SUBMIT_LIMIT form submissions per address every 10 minutes. */
export function checkSubmitRateLimit(key: string, now = Date.now()): boolean {
  const current = submissions.get(key);
  if (current && current.resetAt > now) {
    if (current.count >= SUBMIT_LIMIT) return false;
    current.count += 1;
    return true;
  }
  for (const [existingKey, entry] of submissions) if (entry.resetAt <= now) submissions.delete(existingKey);
  if (submissions.size >= MAX_KEYS) return false;
  submissions.set(key, { count: 1, resetAt: now + SUBMIT_WINDOW_MS });
  return true;
}

/** Test helper. */
export function resetSubmitRateLimit() {
  submissions.clear();
}
