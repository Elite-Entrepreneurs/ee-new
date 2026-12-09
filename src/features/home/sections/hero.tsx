import { ArrowIcon, ButtonLink, HeadlineText, Photo } from '@/components/ee/primitives';
import type { HeroContent } from '@/services/content';
import type { UpcomingEvent } from '@/services/events/luma';

/** "Founders After Five: Queen West Toronto Tech…" → "Founders After Five". */
const series = (title: string) => title.split(':')[0]!.trim();

/*
 * Hero: the headline set large on the left with the lead and buttons beside it, and the wide photo
 * rising into the first screen under them. When Luma has one, the next event sits as a ticket tucked
 * over the photo's top-right corner.
 *
 * Motion hooks (lib/motion/page-motion.tsx): data-hero-title, data-hero-item, data-hero-photo. On wide
 * screens the photo's frame sticks to the viewport while the page scrolls past it, and grows from an
 * inset rounded card to the whole screen as it zooms out.
 */
export function Hero({ content, next }: { content: HeroContent; next?: UpcomingEvent }) {
  const date = next
    ? new Intl.DateTimeFormat('en-CA', { weekday: 'short', month: 'short', day: 'numeric', timeZone: next.timeZone })
        .format(new Date(next.startsAt))
        .replace(',', '')
    : '';
  const city = next?.place?.split(',').pop()?.trim();

  return (
    <section className="hm-hero" aria-labelledby="hero-title">
      <div className="wrap hm-hero__top">
        <h1 id="hero-title" className="hm-hero__title" data-hero-title>
          <HeadlineText headline={content.headline} />
        </h1>

        <div className="hm-hero__side">
          <p className="hm-hero__lead" data-hero-item>
            {content.lead}
          </p>
          <div className="hm-hero__ctas" data-hero-item>
            <ButtonLink link={content.primaryCta} />
            <ButtonLink link={content.secondaryCta} variant="secondary" icon={false} />
          </div>
        </div>
      </div>

      <figure className="hm-hero__stage" data-hero-photo>
        <div className="hm-hero__pin">
          <Photo image={content.image} sizes="100vw" priority parallax reveal={false} className="hm-hero__media" />
          <figcaption className="hm-hero__caption wrap">{content.caption}</figcaption>
        </div>

        {next ? (
          <div className="wrap hm-hero__ticket">
            <a className="hm-next" href={next.href} target="_blank" rel="noopener noreferrer" data-hero-item>
              <span className="hm-next__label">Next up{city ? `, ${city}` : ''}</span>
              <span className="hm-next__title">
                {date}
                <br />
                {series(next.title)}
              </span>
              <span className="hm-next__go">
                {next.soldOut ? 'Sold out, view event' : 'Reserve a seat'}
                <ArrowIcon external />
                <span className="sr-only"> (opens Luma in a new tab)</span>
              </span>
            </a>
          </div>
        ) : null}
      </figure>
    </section>
  );
}
