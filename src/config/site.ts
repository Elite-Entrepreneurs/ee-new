/**
 * Deployment-level site configuration, read from the environment and validated once.
 *
 * NEXT_PUBLIC_SITE_URL   Absolute production origin, used for canonical URLs, sitemap and OG.
 *                        Falls back to the Vercel production URL when unset.
 * SITE_INDEXABLE         "true" only when the site may be indexed. Defaults to false so preview
 *                        deployments stay out of search results (see README › Launch checklist).
 * NEXT_PUBLIC_PARTNER_BOOKING_URL
 *                        Scheduling link behind every "Book a call" button on /partners (Calendly,
 *                        Cal.com, HubSpot meetings…). Unset: the buttons lead to the inquiry form.
 * NEXT_PUBLIC_FIFTEEN_APPLY_URL
 *                        Application form for The Fifteen dinner (/events). Unset: the "Apply"
 *                        button renders as not live yet.
 * NEXT_PUBLIC_PARTNER_VSL_URL
 *                        Partner video on /partners (YouTube, Vimeo, Loom or an .mp4 link).
 *                        Unset: the video section does not render.
 * NEXT_PUBLIC_WHATSAPP_GROUP_URL
 *                        WhatsApp invite link offered after an invite request. Unset: not shown.
 *
 * Tracking (each tool loads only when its id is set; see lib/analytics):
 * NEXT_PUBLIC_META_PIXEL_ID, NEXT_PUBLIC_X_PIXEL_ID, NEXT_PUBLIC_GA_MEASUREMENT_ID
 * NEXT_PUBLIC_VERCEL_ANALYTICS   "true" once Web Analytics is enabled in the Vercel project.
 * NEXT_PUBLIC_X_EVENT_*          X conversion event ids ("tw-…"), one per conversion.
 */
import { z } from 'zod';

const metaPixelId = z.string().regex(/^\d+$/, 'must be the numeric Meta pixel id');
const xPixelId = z.string().regex(/^[a-z0-9]+$/i, 'must be the X pixel id');
const xEventId = z.string().regex(/^tw-[a-z0-9]+-[a-z0-9]+$/i, 'must look like tw-xxxxx-xxxxx');
const gaId = z.string().regex(/^G-[A-Z0-9]+$/, 'must look like G-XXXXXXXXXX');
const whatsappUrl = z.url({ protocol: /^https$/, hostname: /^(chat\.|www\.)?whatsapp\.com$/ });

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000'),
  SITE_INDEXABLE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  NEXT_PUBLIC_PARTNER_BOOKING_URL: z.url().optional(),
  NEXT_PUBLIC_FIFTEEN_APPLY_URL: z.url().optional(),
  NEXT_PUBLIC_PARTNER_VSL_URL: z.url().optional(),
  NEXT_PUBLIC_WHATSAPP_GROUP_URL: whatsappUrl.optional(),
  NEXT_PUBLIC_META_PIXEL_ID: metaPixelId.optional(),
  NEXT_PUBLIC_X_PIXEL_ID: xPixelId.optional(),
  NEXT_PUBLIC_GA_MEASUREMENT_ID: gaId.optional(),
  NEXT_PUBLIC_VERCEL_ANALYTICS: z.enum(['true', 'false']).optional(),
  NEXT_PUBLIC_X_EVENT_PARTNER_INQUIRY: xEventId.optional(),
  NEXT_PUBLIC_X_EVENT_INVITE_REQUEST: xEventId.optional(),
  NEXT_PUBLIC_X_EVENT_NEWSLETTER_SIGNUP: xEventId.optional(),
  NEXT_PUBLIC_X_EVENT_PODCAST_NOTIFY: xEventId.optional(),
  NEXT_PUBLIC_X_EVENT_LUMA_CLICK: xEventId.optional(),
});

/**
 * On Vercel, fall back to the system variables it sets at build time (the production domain,
 * then the deployment's own URL), so canonical URLs never point at localhost when
 * NEXT_PUBLIC_SITE_URL has not been configured.
 */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

const env = envSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : undefined),
  SITE_INDEXABLE: process.env.SITE_INDEXABLE,
  NEXT_PUBLIC_PARTNER_BOOKING_URL: process.env.NEXT_PUBLIC_PARTNER_BOOKING_URL || undefined,
  NEXT_PUBLIC_FIFTEEN_APPLY_URL: process.env.NEXT_PUBLIC_FIFTEEN_APPLY_URL || undefined,
  NEXT_PUBLIC_PARTNER_VSL_URL: process.env.NEXT_PUBLIC_PARTNER_VSL_URL || undefined,
  NEXT_PUBLIC_WHATSAPP_GROUP_URL: process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL || undefined,
  NEXT_PUBLIC_META_PIXEL_ID: process.env.NEXT_PUBLIC_META_PIXEL_ID || undefined,
  NEXT_PUBLIC_X_PIXEL_ID: process.env.NEXT_PUBLIC_X_PIXEL_ID || undefined,
  NEXT_PUBLIC_GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || undefined,
  NEXT_PUBLIC_VERCEL_ANALYTICS: process.env.NEXT_PUBLIC_VERCEL_ANALYTICS || undefined,
  NEXT_PUBLIC_X_EVENT_PARTNER_INQUIRY: process.env.NEXT_PUBLIC_X_EVENT_PARTNER_INQUIRY || undefined,
  NEXT_PUBLIC_X_EVENT_INVITE_REQUEST: process.env.NEXT_PUBLIC_X_EVENT_INVITE_REQUEST || undefined,
  NEXT_PUBLIC_X_EVENT_NEWSLETTER_SIGNUP: process.env.NEXT_PUBLIC_X_EVENT_NEWSLETTER_SIGNUP || undefined,
  NEXT_PUBLIC_X_EVENT_PODCAST_NOTIFY: process.env.NEXT_PUBLIC_X_EVENT_PODCAST_NOTIFY || undefined,
  NEXT_PUBLIC_X_EVENT_LUMA_CLICK: process.env.NEXT_PUBLIC_X_EVENT_LUMA_CLICK || undefined,
});

export const siteConfig = {
  name: 'Elite Entrepreneurs',
  url: new URL(env.NEXT_PUBLIC_SITE_URL),
  locale: 'en_CA',
  language: 'en-CA',
  indexable: env.SITE_INDEXABLE,
  logo: '/assets/ee/brand/logo-brown.png',
  /**
   * External booking link for the first partner call; null until configured.
   * TODO(Splash): set NEXT_PUBLIC_PARTNER_BOOKING_URL in Vercel to Kavya's scheduling link. Every
   * "Book a call" button on /partners appears on the next deploy.
   */
  partnerBookingUrl: env.NEXT_PUBLIC_PARTNER_BOOKING_URL ?? null,
  /** Application form for The Fifteen; null until configured. */
  fifteenApplyUrl: env.NEXT_PUBLIC_FIFTEEN_APPLY_URL ?? null,
  /** TODO(Splash): partner video link (NEXT_PUBLIC_PARTNER_VSL_URL); the section is hidden until set. */
  partnerVslUrl: env.NEXT_PUBLIC_PARTNER_VSL_URL ?? null,
  /** TODO(Splash): WhatsApp group invite link (NEXT_PUBLIC_WHATSAPP_GROUP_URL). */
  whatsappGroupUrl: env.NEXT_PUBLIC_WHATSAPP_GROUP_URL ?? null,
  /** Tracking ids. TODO(Splash): supply them in Vercel; nothing loads without them. */
  tracking: {
    metaPixelId: env.NEXT_PUBLIC_META_PIXEL_ID ?? null,
    xPixelId: env.NEXT_PUBLIC_X_PIXEL_ID ?? null,
    gaMeasurementId: env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? null,
    vercelAnalytics: env.NEXT_PUBLIC_VERCEL_ANALYTICS === 'true',
    xEventIds: {
      partner_inquiry: env.NEXT_PUBLIC_X_EVENT_PARTNER_INQUIRY,
      invite_request: env.NEXT_PUBLIC_X_EVENT_INVITE_REQUEST,
      newsletter_signup: env.NEXT_PUBLIC_X_EVENT_NEWSLETTER_SIGNUP,
      podcast_notify: env.NEXT_PUBLIC_X_EVENT_PODCAST_NOTIFY,
      luma_click: env.NEXT_PUBLIC_X_EVENT_LUMA_CLICK,
    },
  },
} as const;
