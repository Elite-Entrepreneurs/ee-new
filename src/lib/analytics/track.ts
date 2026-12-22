/**
 * Conversion tracking. `track()` sends one event to every tool that is configured; with nothing
 * configured it does nothing. Never pass personal data (names, emails, answers) to it.
 */
export type Conversion = 'partner_inquiry' | 'invite_request' | 'newsletter_signup' | 'podcast_notify' | 'luma_click';

export interface TrackingConfig {
  metaPixelId: string | null;
  xPixelId: string | null;
  gaMeasurementId: string | null;
  vercelAnalytics: boolean;
  /** X needs its own event id for every conversion; a conversion without one is not sent to X. */
  xEventIds: Partial<Record<Conversion, string>>;
}

type Queue = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  exe?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: Queue;
    _fbq?: Queue;
    twq?: Queue;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    va?: (...args: unknown[]) => void;
    vaq?: unknown[];
  }
}

/** Meta's standard event for each conversion; Luma clicks have none, so they are a custom event. */
const META_EVENTS: Record<Conversion, string | null> = {
  partner_inquiry: 'Lead',
  invite_request: 'SubmitApplication',
  newsletter_signup: 'CompleteRegistration',
  podcast_notify: 'CompleteRegistration',
  luma_click: null,
};

let config: TrackingConfig | null = null;

/**
 * Creates each tool's queue before its script has loaded, so the scripts can wait until the page
 * is idle and nothing that happens in the meantime is lost. Runs once per page load.
 */
export function startTracking(next: TrackingConfig) {
  if (config) return;
  config = next;

  if (next.metaPixelId) {
    const fbq: Queue = (...args) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    };
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    window.fbq = window._fbq = fbq;
    fbq('init', next.metaPixelId);
    fbq('track', 'PageView');
  }

  if (next.xPixelId) {
    const twq: Queue = (...args) => {
      if (twq.exe) twq.exe(...args);
      else twq.queue!.push(args);
    };
    twq.queue = [];
    twq.version = '1.1';
    window.twq = twq;
    twq('config', next.xPixelId);
  }

  if (next.gaMeasurementId) {
    const dataLayer = (window.dataLayer ??= []);
    // gtag.js only reads `arguments` objects, not arrays.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', next.gaMeasurementId);
  }

  if (next.vercelAnalytics) {
    window.va ??= (...args) => {
      (window.vaq ??= []).push(args);
    };
  }
}

export function track(event: Conversion, detail: Record<string, string> = {}) {
  if (!config) return;
  try {
    const metaEvent = META_EVENTS[event];
    if (metaEvent) window.fbq?.('track', metaEvent, { content_name: event, ...detail });
    else window.fbq?.('trackCustom', event, detail);

    const xEvent = config.xEventIds[event];
    if (xEvent) window.twq?.('event', xEvent, {});

    window.gtag?.('event', event, detail);
    window.va?.('event', { name: event, data: detail });
  } catch (error) {
    // Tracking must never break a form.
    console.warn('[analytics]', error);
  }
}
