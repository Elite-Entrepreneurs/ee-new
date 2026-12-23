import type { Metadata } from 'next';
import { SiteFooter } from '@/components/ee/site-footer';
import { SiteNav } from '@/components/ee/site-nav';
import { EventsAfterFive } from '@/features/events/sections/after-five';
import { EventsFaq } from '@/features/events/sections/faq';
import { EventsFifteen } from '@/features/events/sections/fifteen';
import { resolveNextUp } from '@/features/events/next-up';
import { EventsHero } from '@/features/events/sections/hero';
import { EventsIntro } from '@/features/events/sections/intro';
import { EventsSidequests } from '@/features/events/sections/sidequests';
import { EventsWorkshops } from '@/features/events/sections/workshops';
import { Calendar } from '@/features/home/sections/calendar';
import { PageMotion } from '@/lib/motion/page-motion';
import { SmoothScroll } from '@/lib/motion/smooth-scroll';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { settingsForSubpage } from '@/lib/site-links';
import { getEventsPage, getSiteSettings } from '@/services/content';
import { getUpcomingEvents } from '@/services/events/luma';

export const dynamic = 'force-static';
/** The Luma event list is refreshed hourly (see services/events/luma.ts). */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getEventsPage();
  return buildPageMetadata(seo);
}

export default async function EventsPage() {
  const [baseSettings, page] = await Promise.all([getSiteSettings(), getEventsPage()]);
  const settings = settingsForSubpage(baseSettings);
  const events = await getUpcomingEvents(page.calendar.calendarId);
  // Each series shows its next date from Luma, or "To be announced soon."
  const next = (rule: Parameters<typeof resolveNextUp>[0]) => resolveNextUp(rule, events);

  return (
    <>
      <SiteNav brand={settings.brand} navigation={settings.navigation} contact={settings.contact} homeHref="/" />
      <main id="main-content" className="hm-page ev-page" tabIndex={-1}>
        {/* How we do events, the four formats, then the calendar (target of the hero button). */}
        <EventsHero content={page.hero} />
        <EventsIntro content={page.intro} />
        <EventsFifteen content={page.fifteen} />
        <EventsSidequests content={page.sidequests} next={next(page.sidequests.next)} />
        <EventsWorkshops content={page.workshops} next={next(page.workshops.next)} />
        <EventsAfterFive content={page.afterFive} next={next(page.afterFive.next)} />
        <Calendar id="calendar" content={page.calendar} events={events} />
        <EventsFaq content={page.faq} />
      </main>
      <SiteFooter settings={settings} />
      <SmoothScroll />
      <PageMotion />
    </>
  );
}
