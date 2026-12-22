import { NextResponse, type NextRequest } from 'next/server';
import { siteConfig } from '@/config/site';
import { newsletterRequestSchema, type NewsletterResponse } from '@/features/newsletter/schema';
import { subscribe } from '@/services/newsletter/beehiiv';

/**
 * POST /api/newsletter: validates a newsletter sign-up and subscribes it in Beehiiv
 * (services/newsletter/beehiiv.ts). Responds `{ ok: true }` only once Beehiiv has accepted it.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 2 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 8;
const hits = new Map<string, number[]>();

/** Best-effort, per-instance throttle; Beehiiv keeps one subscription per address. */
function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_MAX;
}

const reply = (body: NewsletterResponse, status: number) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: NextRequest) {
  // Same-origin only: the form is the one legitimate caller.
  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin && origin !== siteConfig.url.origin) {
    return reply({ ok: false, error: 'invalid' }, 403);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return reply({ ok: false, error: 'invalid' }, 413);

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return reply({ ok: false, error: 'invalid' }, 400);
  }

  const parsed = newsletterRequestSchema.safeParse(json);
  if (!parsed.success) return reply({ ok: false, error: 'invalid' }, 422);

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(ip)) return reply({ ok: false, error: 'rate_limited' }, 429);

  const result = await subscribe({
    email: parsed.data.email,
    medium: parsed.data.placement,
    referringSite: siteConfig.url.origin,
  });

  if (result === 'subscribed') return reply({ ok: true }, 200);
  if (result === 'confirm') return reply({ ok: true, confirm: true }, 200);
  if (result === 'rejected') return reply({ ok: false, error: 'invalid' }, 422);
  if (result === 'unavailable') return reply({ ok: false, error: 'unavailable' }, 503);
  return reply({ ok: false, error: 'failed' }, 502);
}
