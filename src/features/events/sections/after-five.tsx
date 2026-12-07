import { Photo, SectionIndex } from '@/components/ee/primitives';
import { EventTicket } from '@/features/events/components/event-ticket';
import type { NextUp } from '@/features/events/next-up';
import type { EventsAfterFiveContent } from '@/services/content';

/**
 * Founders After Five: the evening format. A wide night photograph opens the section with a
 * small snapshot lifted off its corner; under it the name and line sit on the left and the
 * description and the next date on the right, like the back of an invitation.
 */
export function EventsAfterFive({ content, next }: { content: EventsAfterFiveContent; next: NextUp }) {
  return (
    <section
      id="founders-after-five"
      className="section section--ivory on-beige ev-five"
      aria-labelledby="ev-five-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} />

        <div className="ev-five__figure">
          <Photo image={content.image} sizes="(min-width: 992px) 80vw, 92vw" parallax className="ev-five__photo" />
          <div className="ev-five__inset" data-drift="-40">
            <Photo image={content.inset} sizes="(min-width: 992px) 18vw, 40vw" reveal="clip" />
          </div>
        </div>

        <div className="ev-five__grid">
          <div>
            <h2 id="ev-five-title" className="hm-h2 ev-five__title" data-reveal="lines">
              {content.heading}
            </h2>
            <p className="ev-five__statement" data-reveal="fade">
              {content.statement}
            </p>
          </div>

          <div className="ev-five__side">
            <p className="ev-five__text" data-reveal="fade">
              {content.text}
            </p>
            <EventTicket next={next} />
          </div>
        </div>
      </div>
    </section>
  );
}
