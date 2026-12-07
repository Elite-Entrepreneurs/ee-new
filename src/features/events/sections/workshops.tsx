import { Photo, SectionIndex } from '@/components/ee/primitives';
import { EventTicket } from '@/features/events/components/event-ticket';
import type { NextUp } from '@/features/events/next-up';
import type { EventsWorkshopsContent } from '@/services/content';

/**
 * Workshops: the practical format. Mirrors The Fifteen: the copy leads on the left and a wide
 * room photograph sits on the right. The format's facts run as a ruled row of mono tags, like
 * a course listing, and the next session closes it on the same ticket stub as Sidequests.
 */
export function EventsWorkshops({ content, next }: { content: EventsWorkshopsContent; next: NextUp }) {
  return (
    <section id="workshops" className="section ev-shop" aria-labelledby="ev-shop-title" tabIndex={-1}>
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} heading={content.heading} />

        <div className="ev-shop__grid">
          <div className="ev-shop__copy">
            <h2 id="ev-shop-title" className="hm-h2 ev-shop__title" data-reveal="lines">
              {content.heading}
            </h2>
            <p className="ev-shop__statement" data-reveal="fade">
              {content.statement}
            </p>
            <p className="ev-shop__text" data-reveal="fade">
              {content.text}
            </p>

            <ul className="ev-shop__facts" data-stagger>
              {content.facts.map((fact) => (
                <li key={fact} className="ev-shop__fact" data-stagger-item>
                  {fact}
                </li>
              ))}
            </ul>

            <EventTicket next={next} />
          </div>

          <figure className="ev-shop__figure">
            <Photo image={content.image} sizes="(min-width: 992px) 55vw, 92vw" parallax className="ev-shop__photo" />
            <figcaption className="pt-caption">{content.caption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
