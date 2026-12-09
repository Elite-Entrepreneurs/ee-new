import type { Metadata } from 'next';
import { SiteFooter } from '@/components/ee/site-footer';
import { SiteNav } from '@/components/ee/site-nav';
import { AboutCta } from '@/features/about/sections/cta';
import { Audience } from '@/features/home/sections/audience';
import { Calendar } from '@/features/home/sections/calendar';
import { Gallery } from '@/features/home/sections/gallery';
import { Hero } from '@/features/home/sections/hero';
import { Newsletter } from '@/features/home/sections/newsletter';
import { PartnerBand } from '@/features/home/sections/partner-band';
import { Testimonials } from '@/features/home/sections/testimonials';
import { Story } from '@/features/home/sections/story';
import { WaysIn } from '@/features/home/sections/ways-in';
import { PageMotion } from '@/lib/motion/page-motion';
import { SmoothScroll } from '@/lib/motion/smooth-scroll';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getHomePage, getSiteSettings } from '@/services/content';
import { getUpcomingEvents } from '@/services/events/luma';

/** Fully static: content is read at build time. Revisit (ISR / tag revalidation) with Sanity. */
export const dynamic = 'force-static';
/** The Luma event list is refreshed hourly (see services/events/luma.ts). */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHomePage();
  return buildPageMetadata(seo);
}

export default async function HomePage() {
  const [settings, home] = await Promise.all([getSiteSettings(), getHomePage()]);
  const events = await getUpcomingEvents(home.calendar.calendarId);

  return (
    <>
      <SiteNav brand={settings.brand} navigation={settings.navigation} contact={settings.contact} />
      <main id="main-content" className="hm-page" tabIndex={-1}>
        {/*
          Kept in features/home/sections but not shown for now: Proof (logo strip), Why (story with
          photos) and Ecosystem (the held, dark program list). Story and WaysIn replace them.
        */}
        <Hero content={home.hero} next={events[0]} />
        <Story content={home.story} />
        <WaysIn content={home.waysIn} />
        <Audience content={home.audience} />
        <Calendar content={home.calendar} events={events} />
        <Gallery content={home.gallery} />
        <Testimonials content={home.testimonials} />
        <AboutCta content={home.closing} id="hm-closing-title" tinted />
        <PartnerBand content={home.partnerBand} />
        <Newsletter content={home.newsletter} copy={settings.newsletter} />
      </main>
      <SiteFooter settings={settings} />
      <SmoothScroll />
      <PageMotion />
    </>
  );
}
