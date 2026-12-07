import { SectionIndex } from '@/components/ee/primitives';
import type { EventsIntroContent } from '@/services/content';

/**
 * How we do events: the philosophy before the series. The claim and a short paragraph hold the
 * left column; the three principles run on hairlines beside it, each numbered.
 */
export function EventsIntro({ content }: { content: EventsIntroContent }) {
  return (
    <section
      id="philosophy"
      className="section section--ivory on-beige ev-intro"
      aria-labelledby="ev-intro-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} heading={content.heading} />

        <div className="ev-intro__grid">
          <div className="ev-intro__copy">
            <h2 id="ev-intro-title" className="hm-h2 ev-intro__title" data-reveal="lines">
              {content.heading}
            </h2>
            <p className="ev-intro__text" data-reveal="fade">
              {content.text}
            </p>
          </div>

          <ol className="ev-intro__list" data-stagger>
            {content.principles.map((item, i) => (
              <li key={item.title} className="ev-intro__item" data-stagger-item>
                <span className="ev-intro__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="ev-intro__name">{item.title}</h3>
                  <p className="ev-intro__desc">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
