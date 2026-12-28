// `zod/mini`: the same validation on the client and the server, at a fraction of the bundle.
import * as z from 'zod/mini';

/**
 * Partnership inquiry: the contract shared by the form (client) and the API route (server).
 *
 * Five questions, only what the first call needs: name, company, email, why they are reaching
 * out (in their own words) and their budget. Option values are stable keys sent to the CRM; the labels below are what
 * people see and what Notion, the CRM and Slack receive.
 */

export const BUDGET_OPTIONS = ['under-10k', '10k-25k', '25k-50k', '50k-100k', '100k-plus', 'not-sure'] as const;

export type BudgetOption = (typeof BUDGET_OPTIONS)[number];

/** Human labels, used by the form and in the Notion / CRM / Slack payloads. */
export const BUDGET_LABELS: Record<BudgetOption, string> = {
  'under-10k': 'Under $10K',
  '10k-25k': '$10K to $25K',
  '25k-50k': '$25K to $50K',
  '50k-100k': '$50K to $100K',
  '100k-plus': '$100K+',
  'not-sure': 'Not sure yet',
};

/** Long enough that a real reason has to be written, short enough for one sentence. */
export const REASON_MIN = 20;

const text = (label: string, max: number) =>
  z.pipe(
    z.string().check(z.trim()),
    z
      .string()
      .check(
        z.minLength(1, { error: `${label} is required.` }),
        z.maxLength(max, { error: `${label} must be ${max} characters or fewer.` }),
      ),
  );

export const inquirySchema = z.object({
  name: text('Your name', 120),
  company: text('Company', 160),
  email: z.pipe(
    z.string().check(z.trim(), z.toLowerCase()),
    z.email({ error: 'Enter a valid work email.' }).check(z.maxLength(254, { error: 'Enter a valid work email.' })),
  ),
  reason: z.pipe(
    z.string().check(z.trim()),
    z
      .string()
      .check(
        z.minLength(REASON_MIN, { error: 'Tell us a little more: a sentence or two is enough.' }),
        z.maxLength(2000, { error: 'Please keep this under 2,000 characters.' }),
      ),
  ),
  budget: z.enum(BUDGET_OPTIONS, { error: 'Choose a budget range.' }),
  /** Only offered while a deck is configured (PARTNER_DECK_URL). */
  wantsDeck: z.optional(z.boolean()),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

/** Request body of POST /api/partner-inquiry: the form values plus delivery metadata. */
export const inquiryRequestSchema = z.extend(inquirySchema, {
  /** One id per form session, so a retried or doubled request is only delivered once. */
  submissionId: z.uuid(),
  /** Honeypot. Hidden from people; anything in it marks the request as automated. */
  website: z.optional(z.string().check(z.maxLength(0))),
});

export type InquiryRequest = z.infer<typeof inquiryRequestSchema>;

/** Response body of POST /api/partner-inquiry. */
export type InquiryResponse =
  | { ok: true; /** Present when the deck was requested and exists. */ deckUrl?: string }
  | { ok: false; error: 'invalid' | 'rate_limited' | 'unavailable' | 'failed' };
