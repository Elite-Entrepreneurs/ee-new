// `zod/mini`: the same validation on the client and the server, at a fraction of the bundle.
import * as z from 'zod/mini';

/**
 * Partnership inquiry: the contract shared by the form (client) and the API route (server).
 *
 * The questions qualify a partner before the first call: who they are (and a LinkedIn to check),
 * what kind of partnership they want, the outcome they are after, who they want to reach, how
 * used to sponsoring they are, their budget and timing, and how they found us. Option values are
 * stable keys sent to the CRM; the labels below are what people see and what the CRM and Slack
 * receive.
 */

export const PARTNERSHIP_OPTIONS = ['one-time', 'yearly', 'summit', 'not-sure'] as const;
export const OUTCOME_OPTIONS = [
  'leads',
  'awareness',
  'authority',
  'content',
  'partnerships',
  'recruiting',
  'product',
] as const;
export const AUDIENCE_OPTIONS = ['ecommerce', 'agencies', 'marketers', 'saas', 'investors', 'creators'] as const;
export const EXPERIENCE_OPTIONS = ['never', 'a-few', 'regularly'] as const;
export const BUDGET_OPTIONS = ['under-5k', '5k-10k', '10k-25k', '25k-50k', '50k-plus'] as const;
export const TIMING_OPTIONS = ['this-month', 'next-3-months', 'later-this-year', 'exploring'] as const;
export const SOURCE_OPTIONS = ['referral', 'attended', 'instagram', 'linkedin', 'search', 'other'] as const;

/** Most outcomes a partner can pick, so the answer stays a priority, not a wish list. */
export const MAX_OUTCOMES = 3;

export type PartnershipOption = (typeof PARTNERSHIP_OPTIONS)[number];
export type OutcomeOption = (typeof OUTCOME_OPTIONS)[number];
export type AudienceOption = (typeof AUDIENCE_OPTIONS)[number];
export type ExperienceOption = (typeof EXPERIENCE_OPTIONS)[number];
export type BudgetOption = (typeof BUDGET_OPTIONS)[number];
export type TimingOption = (typeof TIMING_OPTIONS)[number];
export type SourceOption = (typeof SOURCE_OPTIONS)[number];

/** Human labels, used by the form and in the CRM / Slack payloads. */
export const PARTNERSHIP_LABELS: Record<PartnershipOption, string> = {
  'one-time': 'One event (one-time sponsorship)',
  yearly: 'Year-round partner',
  summit: 'The Summit',
  'not-sure': 'Not sure yet',
};

export const OUTCOME_LABELS: Record<OutcomeOption, string> = {
  leads: 'Leads and new clients',
  awareness: 'Brand awareness',
  authority: 'Being seen as the authority (speaking or hosting)',
  content: 'Content (photos and video)',
  partnerships: 'Partnerships and introductions',
  recruiting: 'Recruiting',
  product: 'Product launch or feedback',
};

export const AUDIENCE_LABELS: Record<AudienceOption, string> = {
  ecommerce: 'E-commerce founders',
  agencies: 'Agency owners',
  marketers: 'Marketers',
  saas: 'SaaS and tech founders',
  investors: 'Investors',
  creators: 'Creators',
};

export const EXPERIENCE_LABELS: Record<ExperienceOption, string> = {
  never: 'Never sponsored an event',
  'a-few': 'Sponsored a few',
  regularly: 'Sponsor events regularly',
};

export const BUDGET_LABELS: Record<BudgetOption, string> = {
  'under-5k': 'Under $5K',
  '5k-10k': '$5K to $10K',
  '10k-25k': '$10K to $25K',
  '25k-50k': '$25K to $50K',
  '50k-plus': '$50K+',
};

export const TIMING_LABELS: Record<TimingOption, string> = {
  'this-month': 'This month',
  'next-3-months': 'In the next 3 months',
  'later-this-year': 'Later this year',
  exploring: 'Just exploring',
};

export const SOURCE_LABELS: Record<SourceOption, string> = {
  referral: 'Referred by someone',
  attended: 'Attended an EE event',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  search: 'Google or search',
  other: 'Somewhere else',
};

const text = (label: string, max: number, min = 1) =>
  z.pipe(
    z.string().check(z.trim()),
    z
      .string()
      .check(
        z.minLength(min, { error: min > 1 ? `${label} needs at least ${min} characters.` : `${label} is required.` }),
        z.maxLength(max, { error: `${label} must be ${max} characters or fewer.` }),
      ),
  );

const optionalText = (label: string, max: number) =>
  z.pipe(
    z.string().check(z.trim()),
    z.string().check(z.maxLength(max, { error: `${label} must be ${max} characters or fewer.` })),
  );

/** A LinkedIn profile or company page, with or without "https://" and "www.". */
const LINKEDIN = /^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/(in|company|pub)\/[^\s/?#]+/i;

export const inquirySchema = z.object({
  // About you
  name: text('Your name', 120),
  company: text('Company', 160),
  role: text('Role', 120),
  email: z.pipe(
    z.string().check(z.trim(), z.toLowerCase()),
    z.email({ error: 'Enter a valid work email.' }).check(z.maxLength(254, { error: 'Enter a valid work email.' })),
  ),
  linkedin: z.pipe(
    z.string().check(z.trim()),
    z
      .string()
      .check(
        z.maxLength(300, { error: 'Enter your LinkedIn profile link.' }),
        z.regex(LINKEDIN, { error: 'Enter your LinkedIn profile link, e.g. linkedin.com/in/yourname.' }),
      ),
  ),
  /** Named `companyUrl` because `website` is the honeypot. */
  companyUrl: optionalText('Company website', 300),

  // The partnership
  partnershipType: z.enum(PARTNERSHIP_OPTIONS, { error: 'Choose the kind of partnership.' }),
  outcomes: z
    .array(z.enum(OUTCOME_OPTIONS))
    .check(
      z.minLength(1, { error: 'Choose at least one.' }),
      z.maxLength(MAX_OUTCOMES, { error: `Choose up to ${MAX_OUTCOMES}.` }),
    ),
  audience: z.array(z.enum(AUDIENCE_OPTIONS)).check(z.minLength(1, { error: 'Choose at least one.' })),
  experience: z.enum(EXPERIENCE_OPTIONS, { error: 'Choose one.' }),

  // Budget and timing
  budget: z.enum(BUDGET_OPTIONS, { error: 'Choose a budget range.' }),
  timing: z.enum(TIMING_OPTIONS, { error: 'Choose a timing.' }),

  // Last few
  goals: optionalText('This answer', 4000),
  source: z.enum(SOURCE_OPTIONS, { error: 'Let us know how you found us.' }),
  referrer: optionalText('This answer', 160),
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
