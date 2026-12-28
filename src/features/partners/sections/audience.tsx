import { ArrowIcon } from '@/components/ee/primitives';
import type { PartnersAudienceContent } from '@/services/content';

/**
 * Who the events attract, in one statement. The detail is given on request: the link opens the
 * inquiry form with "The audience breakdown" already chosen.
 */
export function PartnersAudience({ content, inquiryHref }: { content: PartnersAudienceContent; inquiryHref: string }) {
  return (
    <section id="audience" className="section pt-aud" aria-labelledby="pt-aud-title" tabIndex={-1}>
      <div className="wrap pt-aud__layout">
        <h2 id="pt-aud-title" className="hm-h2 pt-aud__title" data-reveal="lines">
          {content.heading}
        </h2>
        <div className="pt-aud__more" data-reveal="fade">
          <p className="pt-aud__lead">{content.lead}</p>
          <a className="tlink" href={inquiryHref} data-interest="audience">
            <span>{content.ctaLabel}</span>
            <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  );
}
