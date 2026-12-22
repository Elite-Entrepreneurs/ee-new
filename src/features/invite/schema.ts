// `zod/mini`: the same validation on the client and the server, at a fraction of the bundle.
import * as z from 'zod/mini';

/**
 * Invite request: the contract shared by the form (client) and the API route (server).
 *
 * The questions qualify a guest for future events: who they are (and a LinkedIn to check), the
 * kind and size of their business, and who they want to be around. Option values are stable keys
 * sent to the CRM; the labels below are what people see and what Notion, the CRM and Slack receive.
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

/** At least seven digits, with the usual spaces, dots, dashes, brackets, "+" or an extension. */
const PHONE = /^(?=(?:\D*\d){7,15}(?:\D|$))[+\d\s().\-x]{7,40}$/i;

export const inviteSchema = z.object({
  // About you
  firstName: text('First name', 60),
  lastName: text('Last name', 60),
  email: z.pipe(
    z.string().check(z.trim(), z.toLowerCase()),
    z.email({ error: 'Enter a valid email.' }).check(z.maxLength(254, { error: 'Enter a valid email.' })),
  ),
  phone: z.pipe(z.string().check(z.trim()), z.string().check(z.regex(PHONE, { error: 'Enter a valid phone number.' }))),
  linkedin: z.pipe(
    z.string().check(z.trim()),
    z
      .string()
      .check(
        z.maxLength(300, { error: 'Enter your LinkedIn profile link.' }),
        z.regex(LINKEDIN, { error: 'Enter your LinkedIn profile link, e.g. linkedin.com/in/yourname.' }),
      ),
  ),

  // Your business
  company: text('Business name', 160),
  industry: z.enum(INDUSTRY_OPTIONS, { error: 'Choose your type of business.' }),
  revenue: z.enum(REVENUE_OPTIONS, { error: 'Choose your annual revenue.' }),

  // Your room
  meet: z.array(z.enum(MEET_OPTIONS)).check(z.minLength(1, { error: 'Choose at least one.' })),
  partnerConsent: z.boolean(),

  // "Apply to speak" uses this form with one extra question.
  speaking: z.optional(z.boolean()),
  talk: z.optional(optionalText('This answer', 2000)),
});

export type InviteInput = z.infer<typeof inviteSchema>;

export const fullName = (input: Pick<InviteInput, 'firstName' | 'lastName'>) => `${input.firstName} ${input.lastName}`;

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
