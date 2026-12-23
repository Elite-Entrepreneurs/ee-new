import type { Metadata } from 'next';
import { SiteFooter } from '@/components/ee/site-footer';
import { SiteNav } from '@/components/ee/site-nav';
import { resolveNextUp } from '@/features/events/next-up';
import { EventsFaq } from '@/features/events/sections/faq';
import { FifteenHero } from '@/features/events/sections/fifteen-hero';
import { FifteenNight, FifteenSeat } from '@/features/events/sections/fifteen-night';
import { PageMotion } from '@/lib/motion/page-motion';
import { SmoothScroll } from '@/lib/motion/smooth-scroll';
import { JsonLd, eventJsonLd } from '@/lib/seo/json-ld';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { settingsForSubpage } from '@/lib/site-links';
import { getEventsPage, getFifteenPage, getSiteSettings } from '@/services/content';
import { getUpcomingEvents } from '@/services/events/luma';

export const dynamic = 'force-static';
/** The next dinner comes from Luma, refreshed hourly (see services/events/luma.ts). */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getFifteenPage();
  return buildPageMetadata(seo);
}

export default async function FifteenPage() {
  const [baseSettings, page, eventsPage] = await Promise.all([getSiteSettings(), getFifteenPage(), getEventsPage()]);
  const settings = settingsForSubpage(baseSettings);
  const events = await getUpcomingEvents(eventsPage.calendar.calendarId);
  const next = resolveNextUp(page.hero.next, events);
  const dinner = events.find((event) => event.href === next.href);

  return (
    <>
      {dinner ? <JsonLd data={eventJsonLd(dinner)} /> : null}
      <SiteNav brand={settings.brand} navigation={settings.navigation} contact={settings.contact} homeHref="/" />
      <main id="main-content" className="hm-page ev-page" tabIndex={-1}>
        <FifteenHero content={page.hero} next={next} />
        <FifteenNight content={page.night} />
        <FifteenSeat content={page.seat} />
        <EventsFaq content={page.faq} />
      </main>
      <SiteFooter settings={settings} />
      <SmoothScroll />
      <PageMotion />
    </>
  );
}
