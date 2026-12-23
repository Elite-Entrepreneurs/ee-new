import type { CSSProperties } from 'react';
import { ButtonLink, Photo } from '@/components/ee/primitives';
import { EventTicket } from '@/features/events/components/event-ticket';
import type { NextUp } from '@/features/events/next-up';
import type { FifteenHeroContent } from '@/services/content';

/**
 * The Fifteen's own page: what it is and the button first, then the table beside the plain
 * facts (seats, who, price, where), so nobody has to hunt for them. The next date shows only
 * when a dinner is listed on Luma.
 */
export function FifteenHero({ content, next }: { content: FifteenHeroContent; next: NextUp }) {
  return (
    <section className="ev-hero" aria-labelledby="fif-title">
      <div className="wrap">
        <div className="ev-hero__head fif-hero__head">
          <h1 id="fif-title" className="hm-display" data-hero-title>
            {content.heading}
          </h1>
          <div className="ev-hero__side" data-hero-item>
            <p className="ev-hero__lead">{content.lead}</p>
            <ButtonLink link={content.cta} />
          </div>
        </div>

        <div className="fif-hero__grid">
          <div data-hero-item>
            <Photo
              image={content.image}
              sizes="(min-width: 992px) 60vw, 92vw"
              priority
              reveal={false}
              className="fif-hero__photo"
            />
          </div>
          <div className="fif-hero__side" data-hero-item>
            <ol className="ev-seats" aria-hidden="true" data-inview>
              {Array.from({ length: 15 }, (_, i) => (
                <li key={i} style={{ '--i': i } as CSSProperties} />
              ))}
            </ol>
            <dl className="fif-facts">
              {content.facts.map((fact) => (
                <div key={fact.label} className="fif-facts__row">
                  <dt>{fact.label}</dt>
                  <dd>{fact.text}</dd>
                </div>
              ))}
            </dl>
            <EventTicket next={next} className="fif-hero__ticket" />
          </div>
        </div>
      </div>
    </section>
  );
}
