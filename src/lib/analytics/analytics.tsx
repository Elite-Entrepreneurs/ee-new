'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { startTracking, track, type TrackingConfig } from './track';

const isLuma = (hostname: string) => /(^|\.)(luma\.com|lu\.ma)$/.test(hostname);

/**
 * Loads the configured tracking tools once the page is idle (`lazyOnload`), and reports clicks on
 * any Luma link. Clicks inside Luma's embedded calendar happen in Luma's own frame and cannot be
 * seen from here.
 */
export function Analytics({ config }: { config: TrackingConfig }) {
  useEffect(() => {
    startTracking(config);
    const onClick = (event: MouseEvent) => {
      // Left and middle clicks open the link; a right click does not.
      if (event.button > 1) return;
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (link && isLuma(link.hostname)) track('luma_click', { link_url: link.origin + link.pathname });
    };
    document.addEventListener('click', onClick);
    document.addEventListener('auxclick', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('auxclick', onClick);
    };
  }, [config]);

  return (
    <>
      {config.metaPixelId ? (
        <Script id="meta-pixel" src="https://connect.facebook.net/en_US/fbevents.js" strategy="lazyOnload" />
      ) : null}
      {config.xPixelId ? (
        <Script id="x-pixel" src="https://static.ads-twitter.com/uwt.js" strategy="lazyOnload" />
      ) : null}
      {config.gaMeasurementId ? (
        <Script
          id="ga4"
          src={`https://www.googletagmanager.com/gtag/js?id=${config.gaMeasurementId}`}
          strategy="lazyOnload"
        />
      ) : null}
      {config.vercelAnalytics ? (
        <Script id="vercel-analytics" src="/_vercel/insights/script.js" strategy="lazyOnload" />
      ) : null}
    </>
  );
}
