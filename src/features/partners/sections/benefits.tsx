import { ButtonLink, SectionIndex } from '@/components/ee/primitives';
import type { Link, PartnersBenefitsContent } from '@/services/content';

/**
 * What partners get: on the tinted band. The heading and a booking button hold the left
 * column (sticky on desktop) while each benefit runs on a hairline with one line on what it means.
 */
export function PartnersBenefits({ content, bookCall }: { content: PartnersBenefitsContent; bookCall: Link }) {
  return (
    <section id="benefits" className="section pt-get" aria-labelledby="pt-get-title" tabIndex={-1}>
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} heading={content.heading} />

        <div className="pt-get__layout">
          <div className="pt-get__head">
            <h2 id="pt-get-title" className="hm-h2" data-reveal="lines">
              {content.heading}
            </h2>
            {content.lead ? (
              <p className="pt-get__lead" data-reveal="fade">
                {content.lead}
              </p>
            ) : null}
            <div data-reveal="fade">
              <ButtonLink link={bookCall} />
            </div>
          </div>

          <ol className="pt-get__list" data-stagger>
            {content.items.map((item, i) => (
              <li key={item.title} className="pt-get__item" data-stagger-item>
                <span className="pt-get__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="pt-get__body">
                  <h3 className="pt-get__name">{item.title}</h3>
                  <p className="pt-get__text">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
