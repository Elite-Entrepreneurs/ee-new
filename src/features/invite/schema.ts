// `zod/mini`: the same validation on the client and the server, at a fraction of the bundle.
import * as z from 'zod/mini';

/**
 * Invite request: the contract shared by the form (client) and the API route (server).
 *
 * The questions qualify a guest for future events and tell us who to put them in a room with:
 * who they are (and a LinkedIn to check), the size and kind of their business, what they are
 * stuck on, who they want to meet, what they could offer others, and what they plan to buy,
 * which is what event partners want to know. Option values are stable keys sent to the CRM;
 * the labels below are what people see and what the CRM and Slack receive.
 */

export const INDUSTRY_OPTIONS = [
  'ecommerce',
  'saas',
  'ai',
  'agency',
  'creator',
  'finance-real-estate',
  'health-wellness',
  'other',
] as const;
export const REVENUE_OPTIONS = ['pre-revenue', 'under-250k', '250k-1m', '1m-5m', '5m-20m', '20m-plus'] as const;
export const TEAM_OPTIONS = ['solo', '2-10', '11-50', '51-200', '200-plus'] as const;
export const OBSTACLE_OPTIONS = [
  'customers',
  'scaling',
  'hiring',
  'fundraising',
  'cash-flow',
  'partnerships',
  'product',
  'focus',
] as const;
export const MEET_OPTIONS = [
  'founders-same-stage',
  'founders-ahead',
  'investors',
  'operators',
  'clients',
  'service-providers',
  'brand-partners',
  'mentors',
] as const;
export const BUYING_OPTIONS = [
  'marketing',
  'software',
  'payments-finance',
  'talent',
  'legal-accounting',
  'logistics',
  'real-estate',
  'none',
] as const;
export const FORMAT_OPTIONS = ['summit', 'the-fifteen', 'sidequests', 'workshops', 'after-five'] as const;
export const SOURCE_OPTIONS = ['friend', 'attended', 'instagram', 'linkedin', 'search', 'other'] as const;

/** Most obstacles a person can pick, so the answer stays a priority, not a wish list. */
export const MAX_OBSTACLES = 3;

export const INDUSTRY_LABELS: Record<(typeof INDUSTRY_OPTIONS)[number], string> = {
  ecommerce: 'E-commerce',
  saas: 'SaaS and software',
  ai: 'AI',
  agency: 'Agency or services',
  creator: 'Creator or media',
  'finance-real-estate': 'Finance or real estate',
  'health-wellness': 'Health and wellness',
  other: 'Something else',
};

export const REVENUE_LABELS: Record<(typeof REVENUE_OPTIONS)[number], string> = {
  'pre-revenue': 'Pre-revenue',
  'under-250k': 'Under $250K',
  '250k-1m': '$250K to $1M',
  '1m-5m': '$1M to $5M',
  '5m-20m': '$5M to $20M',
  '20m-plus': '$20M+',
};

export const TEAM_LABELS: Record<(typeof TEAM_OPTIONS)[number], string> = {
  solo: 'Just me',
  '2-10': '2 to 10',
  '11-50': '11 to 50',
  '51-200': '51 to 200',
  '200-plus': '200+',
};

export const OBSTACLE_LABELS: Record<(typeof OBSTACLE_OPTIONS)[number], string> = {
  customers: 'Getting customers',
  scaling: 'Scaling operations',
  hiring: 'Hiring the right people',
  fundraising: 'Raising money',
  'cash-flow': 'Cash flow',
  partnerships: 'Finding partners',
  product: 'Product',
  focus: 'Focus and time',
};

export const MEET_LABELS: Record<(typeof MEET_OPTIONS)[number], string> = {
  'founders-same-stage': 'Founders at my stage',
  'founders-ahead': 'Founders a few steps ahead',
  investors: 'Investors',
  operators: 'Operators to hire',
  clients: 'Potential clients',
  'service-providers': 'Agencies and service providers',
  'brand-partners': 'Brands to partner with',
  mentors: 'Mentors',
};

export const BUYING_LABELS: Record<(typeof BUYING_OPTIONS)[number], string> = {
  marketing: 'Marketing or ads',
  software: 'Software and tools',
  'payments-finance': 'Banking, payments or finance',
  talent: 'Hiring or recruiting',
  'legal-accounting': 'Legal or accounting',
  logistics: 'Logistics or fulfilment',
  'real-estate': 'Office or real estate',
  none: 'Nothing planned',
};

export const FORMAT_LABELS: Record<(typeof FORMAT_OPTIONS)[number], string> = {
  summit: 'The Summit',
  'the-fifteen': 'The Fifteen',
  sidequests: 'Sidequests',
  workshops: 'Workshops',
  'after-five': 'Founders After Five',
};

export const SOURCE_LABELS: Record<(typeof SOURCE_OPTIONS)[number], string> = {
  friend: 'A friend or attendee',
  attended: 'I’ve been to an EE event',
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

export const inviteSchema = z.object({
  // About you
  name: text('Your name', 120),
  email: z.pipe(
    z.string().check(z.trim(), z.toLowerCase()),
    z.email({ error: 'Enter a valid email.' }).check(z.maxLength(254, { error: 'Enter a valid email.' })),
  ),
  phone: optionalText('Phone', 40),
  linkedin: z.pipe(
    z.string().check(z.trim()),
    z
      .string()
      .check(
        z.maxLength(300, { error: 'Enter your LinkedIn profile link.' }),
        z.regex(LINKEDIN, { error: 'Enter your LinkedIn profile link, e.g. linkedin.com/in/yourname.' }),
      ),
  ),
  instagram: optionalText('Instagram', 120),
  city: text('City', 120),

  // Your business
  company: text('Company', 160),
  role: text('Role', 120),
  website: optionalText('Website', 300),
  industry: z.enum(INDUSTRY_OPTIONS, { error: 'Choose your industry.' }),
  // Optional (an unanswered radio group reads as null): kept private, only used to place guests well.
  revenue: z.nullish(z.enum(REVENUE_OPTIONS)),
  team: z.nullish(z.enum(TEAM_OPTIONS)),

  // Right now
  obstacles: z
    .array(z.enum(OBSTACLE_OPTIONS))
    .check(z.maxLength(MAX_OBSTACLES, { error: `Choose up to ${MAX_OBSTACLES}.` })),
  challenge: optionalText('This answer', 2000),
  meet: z.array(z.enum(MEET_OPTIONS)).check(z.minLength(1, { error: 'Choose at least one.' })),
  offer: optionalText('This answer', 2000),
  buying: z.array(z.enum(BUYING_OPTIONS)).check(z.maxLength(BUYING_OPTIONS.length)),

  // Events
  formats: z.array(z.enum(FORMAT_OPTIONS)).check(z.maxLength(FORMAT_OPTIONS.length)),
  source: z.nullish(z.enum(SOURCE_OPTIONS)),
  referrer: optionalText('This answer', 160),
  partnerConsent: z.boolean(),

  // "Apply to speak" uses this form with one extra question.
  speaking: z.optional(z.boolean()),
  talk: z.optional(optionalText('This answer', 2000)),
});

export type InviteInput = z.infer<typeof inviteSchema>;

/** Request body of POST /api/invite-request: the form values plus delivery metadata. */
export const inviteRequestSchema = z.extend(inviteSchema, {
  /** One id per form session, so a retried or doubled request is only delivered once. */
  submissionId: z.uuid(),
  /** Honeypot. Hidden from people; anything in it marks the request as automated. */
  url: z.optional(z.string().check(z.maxLength(0))),
});

export type InviteRequest = z.infer<typeof inviteRequestSchema>;

/** Response body of POST /api/invite-request. */
export type InviteResponse = { ok: true } | { ok: false; error: 'invalid' | 'rate_limited' | 'unavailable' | 'failed' };
