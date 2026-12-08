import { ArrowIcon, ButtonLink, HeadlineText, Photo } from '@/components/ee/primitives';
import type { HeroContent } from '@/services/content';
import type { UpcomingEvent } from '@/services/events/luma';

/** "Side Quests: Founders Padel Night" → "Founders Padel Night". */
const shortTitle = (title: string) => title.split(':').slice(1).join(':').trim() || title;

/*
 * Hero: a full-bleed photograph under a flat espresso wash, the headline set huge across its
 * lower edge, then the lead, the two buttons and, when Luma has one, a card for the next event.
 * The nav floats over the top of the photo.
 *
 * Motion hooks (lib/motion/page-motion.tsx): data-hero-title, data-hero-item, data-parallax.
 */
export function Hero({ content, next }: { content: HeroContent; next?: UpcomingEvent }) {
  const date = next
    ? new Intl.DateTimeFormat('en-CA', { weekday: 'short', month: 'short', day: 'numeric', timeZone: next.timeZone })
        .format(new Date(next.startsAt))
        .replace(',', '')
    : null;
  return (
    <section className="hm-hero" aria-labelledby="hero-title">
      <div className="hm-hero__bg" aria-hidden="true">
        <Photo image={content.image} sizes="100vw" priority parallax reveal={false} className="hm-hero__media" />
      </div>

      <div className="wrap hm-hero__inner">
        <h1 id="hero-title" className="hm-hero__title" data-hero-title>
          <HeadlineText headline={content.headline} />
        </h1>

        <div className="hm-hero__row">
          <div className="hm-hero__side">
            <p className="hm-hero__lead" data-hero-item>
              {content.lead}
            </p>
            <div className="hm-hero__ctas" data-hero-item>
              <ButtonLink link={content.primaryCta} />
              <ButtonLink link={content.secondaryCta} variant="light" icon={false} />
            </div>
          </div>

          {next ? (
            <a className="hm-next" href={next.href} target="_blank" rel="noopener noreferrer" data-hero-item>
              <span className="hm-next__label">Next up{next.place ? ` · ${next.place}` : ''}</span>
              <span className="hm-next__date">{date}</span>
              <span className="hm-next__title">{shortTitle(next.title)}</span>
              <span className="hm-next__go">
                {next.soldOut ? 'Sold out, view event' : 'Reserve a seat'}
                <ArrowIcon external />
                <span className="sr-only"> (opens Luma in a new tab)</span>
              </span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
