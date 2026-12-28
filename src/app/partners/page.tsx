import type { Metadata } from 'next';
import { SiteFooter } from '@/components/ee/site-footer';
import { SiteNav } from '@/components/ee/site-nav';
import { siteConfig } from '@/config/site';
import { PartnersAudience } from '@/features/partners/sections/audience';
import { PartnersBenefits } from '@/features/partners/sections/benefits';
import { PartnersHero } from '@/features/partners/sections/hero';
import { PartnersInquiry } from '@/features/partners/sections/inquiry';
import { PartnersPast } from '@/features/partners/sections/past-partners';
import { PartnersVideo } from '@/features/partners/sections/video';
import { PartnersStories } from '@/features/partners/sections/stories';
import { PageMotion } from '@/lib/motion/page-motion';
import { SmoothScroll } from '@/lib/motion/smooth-scroll';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getPartnerDeckUrl } from '@/services/partners/config';
import { settingsForSubpage } from '@/lib/site-links';
import type { Link } from '@/services/content';
import { getPartnersPage, getSiteSettings } from '@/services/content';

export const dynamic = 'force-static';

const INQUIRY_HREF = '#inquiry';

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPartnersPage();
  return buildPageMetadata(seo);
}

export default async function PartnersPage() {
  const [baseSettings, page] = await Promise.all([getSiteSettings(), getPartnersPage()]);
  const settings = settingsForSubpage(baseSettings);
  // Sponsors get their own button in the menu bar: this page leads to the inquiry form.
  const navigation = { ...settings.navigation, cta: { label: 'Partner with us', href: INQUIRY_HREF } };
  const deckAvailable = Boolean(getPartnerDeckUrl());

  // "Book a call" uses the configured scheduling link. Until one is set, the button says what it
  // actually does ("Send an inquiry") and leads to the form, and the duplicate text link is hidden.
  const booking: Link | null = siteConfig.partnerBookingUrl
    ? { label: page.bookCallLabel, href: siteConfig.partnerBookingUrl, external: true }
    : null;
  const bookCall: Link = booking ?? { label: 'Send an inquiry', href: INQUIRY_HREF };

  return (
    <>
      <SiteNav brand={settings.brand} navigation={navigation} contact={settings.contact} homeHref="/" />
      <main id="main-content" className="hm-page pt-page" tabIndex={-1}>
        {/* Short on purpose: the point, the proof, testimonials, what partners get, the form. */}
        <PartnersHero
          content={page.hero}
          bookCall={bookCall}
          inquiryHref={INQUIRY_HREF}
          deckAvailable={deckAvailable}
        />
        <PartnersPast content={page.pastPartners} />
        {siteConfig.partnerVslUrl ? <PartnersVideo url={siteConfig.partnerVslUrl} /> : null}
        <PartnersStories content={page.stories} />
        <PartnersAudience content={page.audience} inquiryHref={INQUIRY_HREF} />
        <PartnersBenefits content={page.benefits} bookCall={bookCall} />
        <PartnersInquiry
          content={page.inquiry}
          bookCall={booking}
          contactEmail={settings.contact.email}
          deckAvailable={deckAvailable}
        />
      </main>
      <SiteFooter settings={settings} />
      <SmoothScroll />
      <PageMotion />
    </>
  );
}
