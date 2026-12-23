import type { Event, FAQPage, Organization, WebSite, WithContext } from 'schema-dts';
import { siteConfig } from '@/config/site';
import type { FaqItem } from '@/services/content';
import type { UpcomingEvent } from '@/services/events/luma';

type JsonLdDocument = WithContext<Organization> | WithContext<WebSite> | WithContext<Event> | WithContext<FAQPage>;

/**
 * Renders schema.org JSON-LD. `<` is escaped so content can never close the script tag
 * (pattern from the Next.js JSON-LD guide).
 */
export function JsonLd({ data }: { data: JsonLdDocument | JsonLdDocument[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

/** One id for the organization, so events and pages can point at the same entity. */
export const ORGANIZATION_ID = new URL('/#organization', siteConfig.url).toString();

/** Facts come from Luma as they are; anything Luma does not give is left out, never guessed. */
export function eventJsonLd(event: UpcomingEvent): WithContext<Event> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    url: event.href,
    image: event.image,
    startDate: event.startsAt,
    ...(event.endsAt ? { endDate: event.endsAt } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    ...(event.place
      ? {
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode' as const,
          location: { '@type': 'Place' as const, name: event.place, address: event.place },
        }
      : {}),
    ...(event.offer
      ? {
          offers: {
            '@type': 'Offer' as const,
            url: event.href,
            price: event.offer.price,
            priceCurrency: event.offer.currency,
            availability: event.soldOut
              ? ('https://schema.org/SoldOut' as const)
              : ('https://schema.org/InStock' as const),
          },
        }
      : {}),
    organizer: {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: siteConfig.name,
      url: siteConfig.url.toString(),
    },
  };
}

/** Built from the same items the page shows, so the two can never differ. */
export function faqJsonLd(items: FaqItem[]): WithContext<FAQPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
