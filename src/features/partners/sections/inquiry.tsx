import { ButtonLink } from '@/components/ee/primitives';
import { InquiryForm } from '@/features/partners/components/inquiry-form';
import type { InquiryContent, Link } from '@/services/content';

/**
 * Partnership inquiry: the final conversion point. Heading and one line on the left (plus the
 * booking button once a link is configured); the short form on a raised panel on the right.
 */
export function PartnersInquiry({
  content,
  bookCall,
  contactEmail,
  deckAvailable,
}: {
  content: InquiryContent;
  /** The external booking link, or null when none is configured. */
  bookCall: Link | null;
  contactEmail: string;
  deckAvailable: boolean;
}) {
  return (
    <section id="inquiry" className="section pt-inq" aria-labelledby="pt-inq-title" tabIndex={-1}>
      <div className="wrap">
        <div className="pt-inq__grid">
          <div className="pt-inq__head">
            <h2 id="pt-inq-title" className="hm-h2" data-reveal="lines">
              {content.heading}
            </h2>
            <p className="pt-inq__intro" data-reveal="fade">
              {content.intro}
            </p>
            {bookCall ? (
              <div data-reveal="fade">
                <ButtonLink link={bookCall} variant="secondary" />
              </div>
            ) : null}
          </div>

          <div className="pt-inq__panel" data-reveal="fade">
            <InquiryForm
              content={content}
              bookCall={bookCall}
              contactEmail={contactEmail}
              deckAvailable={deckAvailable}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
