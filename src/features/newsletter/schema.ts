// `zod/mini` is Zod's tree-shakable build: same validation, a fraction of the client bundle.
import * as z from 'zod/mini';

/** Newsletter sign-up input, shared by the client form and POST /api/newsletter. */
export function createNewsletterSchema(invalidEmailMessage: string) {
  const error = { error: invalidEmailMessage };
  return z.object({
    email: z.pipe(z.string().check(z.trim()), z.email(error).check(z.maxLength(256, error))),
  });
}

export type NewsletterInput = z.infer<ReturnType<typeof createNewsletterSchema>>;

/** Where on the site the form sits; recorded in Beehiiv as the subscription's medium. */
export const NEWSLETTER_PLACEMENTS = ['homepage', 'invite'] as const;
export type NewsletterPlacement = (typeof NEWSLETTER_PLACEMENTS)[number];

/** Request body of POST /api/newsletter. */
export const newsletterRequestSchema = z.extend(createNewsletterSchema('Invalid email.'), {
  placement: z.enum(NEWSLETTER_PLACEMENTS),
  /** Honeypot. Hidden from people; anything in it marks the request as automated. */
  website: z.optional(z.string().check(z.maxLength(0))),
});

/** Response body of POST /api/newsletter. `confirm`: a double opt-in email is on its way. */
export type NewsletterResponse =
  { ok: true; confirm?: true } | { ok: false; error: 'invalid' | 'rate_limited' | 'unavailable' | 'failed' };
