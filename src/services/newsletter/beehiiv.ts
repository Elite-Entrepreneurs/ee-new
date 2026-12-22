import 'server-only';

/**
 * Newsletter sign-ups go straight to Beehiiv.
 *
 * BEEHIIV_API_KEY         API key with the subscriptions:write scope.
 * BEEHIIV_PUBLICATION_ID  The publication that receives sign-ups ("pub_…").
 *                         TODO(Splash): supply both for "Splash's Scripts".
 *
 * Unset: sign-ups are refused (`unavailable`) and the visitor is told so. A success is only
 * reported after Beehiiv has returned the subscription.
 */
const API_URL = 'https://api.beehiiv.com/v2';
const TIMEOUT_MS = 8000;

/** `confirm`: Beehiiv accepted the address and is waiting for the double opt-in click. */
export type SubscribeResult = 'subscribed' | 'confirm' | 'rejected' | 'unavailable' | 'failed';

function getConfig(): { key: string; publicationId: string } | null {
  const key = process.env.BEEHIIV_API_KEY?.trim();
  const publicationId = process.env.BEEHIIV_PUBLICATION_ID?.trim();
  if (!key || !publicationId) return null;
  if (!/^pub_[\w-]+$/.test(publicationId)) {
    console.error('[newsletter] BEEHIIV_PUBLICATION_ID must start with "pub_".');
    return null;
  }
  return { key, publicationId };
}

export const isNewsletterConfigured = () => getConfig() !== null;

/** BEEHIIV_API_BASE_URL points at a stand-in server for local tests. Loopback hosts only. */
function baseUrl(): string {
  const override = process.env.BEEHIIV_API_BASE_URL;
  if (override && URL.canParse(override)) {
    if (['localhost', '127.0.0.1', '[::1]'].includes(new URL(override).hostname)) return override.replace(/\/$/, '');
  }
  return API_URL;
}

export async function subscribe(signup: {
  email: string;
  medium: string;
  referringSite: string;
}): Promise<SubscribeResult> {
  const config = getConfig();
  if (!config) {
    console.warn('[newsletter] Beehiiv is not configured; sign-up not accepted.');
    return 'unavailable';
  }
  try {
    const response = await fetch(`${baseUrl()}/publications/${config.publicationId}/subscriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: signup.email,
        // Someone who unsubscribed and fills in the form again is knowingly coming back.
        reactivate_existing: true,
        utm_source: 'website',
        utm_medium: signup.medium,
        referring_site: signup.referringSite,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
    if (!response.ok) {
      console.error(`[newsletter] Beehiiv responded ${response.status}`);
      return 'failed';
    }
    const body = (await response.json()) as { data?: { id?: string; status?: string } };
    const status = body.data?.id ? body.data.status : undefined;
    if (status === 'active' || status === 'validating') return 'subscribed';
    if (status === 'pending') return 'confirm';
    if (status === 'invalid') return 'rejected';
    console.error(`[newsletter] Beehiiv returned an unexpected subscription status: ${status ?? 'none'}`);
    return 'failed';
  } catch (error) {
    console.error('[newsletter] Beehiiv request failed:', error instanceof Error ? error.message : error);
    return 'failed';
  }
}
