// `zod/mini`: the same validation on the client and the server, at a fraction of the bundle.
import * as z from 'zod/mini';

/**
 * Partnership inquiry: the contract shared by the form (client) and the API route (server).
 *
 * Five questions, only what the first call needs: name, company, email, what they are interested
 * in and their budget. Option values are stable keys sent to the CRM; the labels below are what
 * people see and what Notion, the CRM and Slack receive.
 */

export const INTEREST_OPTIONS = ['one-event', 'yearly', 'co-host', 'hire', 'audience', 'not-sure'] as const;
export const BUDGET_OPTIONS = ['under-5k', '5k-10k', '10k-25k', '25k-50k', '50k-plus', 'not-sure'] as const;

export type InterestOption = (typeof INTEREST_OPTIONS)[number];
export type BudgetOption = (typeof BUDGET_OPTIONS)[number];

/** Human labels, used by the form and in the Notion / CRM / Slack payloads. */
export const INTEREST_LABELS: Record<InterestOption, string> = {
  'one-event': 'Partnering on one event',
  yearly: 'Year-round partnership',
  'co-host': 'Co-hosting an event',
  hire: 'Hiring you to host our event',
  audience: 'The audience breakdown',
  'not-sure': 'Not sure yet',
};

export const BUDGET_LABELS: Record<BudgetOption, string> = {
  'under-5k': 'Under $5K',
  '5k-10k': '$5K to $10K',
  '10k-25k': '$10K to $25K',
  '25k-50k': '$25K to $50K',
  '50k-plus': '$50K+',
  'not-sure': 'Not sure yet',
};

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
  interests: z.array(z.enum(INTEREST_OPTIONS)).check(z.minLength(1, { error: 'Choose at least one.' })),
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
