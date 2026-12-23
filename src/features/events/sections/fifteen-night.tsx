import { ButtonLink } from '@/components/ee/primitives';
import type { FifteenNightContent, FifteenSeatContent } from '@/services/content';

/** What the evening is like, on the same ruled list as "How we do events". */
export function FifteenNight({ content }: { content: FifteenNightContent }) {
  return (
    <section id="the-night" className="section section--ivory on-beige" aria-labelledby="fif-night-title">
      <div className="wrap ev-intro__grid">
        <div>
          <h2 id="fif-night-title" className="hm-h2 ev-intro__title" data-reveal="lines">
            {content.heading}
          </h2>
          <p className="ev-intro__text" data-reveal="fade">
            {content.text}
          </p>
        </div>
        <ul className="ev-intro__list" data-stagger>
          {content.points.map((point) => (
            <li key={point.title} className="ev-intro__item" data-stagger-item>
              <h3 className="ev-intro__name">{point.title}</h3>
              <p className="ev-intro__desc">{point.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** From request to seat: three steps in order, side by side on desktop. */
export function FifteenSeat({ content }: { content: FifteenSeatContent }) {
  return (
    <section id="get-a-seat" className="section" aria-labelledby="fif-seat-title">
      <div className="wrap">
        <div className="fif-seat__head">
          <h2 id="fif-seat-title" className="hm-h2" data-reveal="lines">
            {content.heading}
          </h2>
          <ButtonLink link={content.cta} />
        </div>
        <ol className="fif-seat__steps" data-stagger>
          {content.steps.map((step) => (
            <li key={step.title} className="fif-seat__step" data-stagger-item>
              <h3 className="ev-intro__name">{step.title}</h3>
              <p className="ev-intro__desc">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
