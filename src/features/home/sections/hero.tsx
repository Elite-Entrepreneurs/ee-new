import { ArrowIcon, HeadlineText, Photo } from '@/components/ee/primitives';
import type { HeroContent } from '@/services/content';
import type { UpcomingEvent } from '@/services/events/luma';

/** "Founders After Five: Queen West Toronto Tech…" → "Founders After Five". */
const series = (title: string) => title.split(':')[0]!.trim();

/*
 * Hero: a full-bleed photograph under a flat espresso wash, the headline set huge across its
 * lower edge and, when Luma has one, a card for the next event beside it. A brown strip of the
 * formats closes it. The nav floats over the top of the photo.
 *
 * Motion hooks (lib/motion/page-motion.tsx): data-hero-title, data-hero-item, data-parallax.
 */
export function Hero({ content, next }: { content: HeroContent; next?: UpcomingEvent }) {
  const when = next ? new Date(next.startsAt) : null;
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-CA', { ...options, timeZone: next!.timeZone }).format(when!);
  const date = next ? format({ weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '') : '';
  const time = next
    ? format({ hour: 'numeric', minute: '2-digit' }).replace(
        /\s?([ap])\.?m\.?/i,
        (_, ap: string) => ` ${ap.toUpperCase()}M`,
      )
    : '';
  const [street, ...rest] = (next?.place ?? '').split(',').map((part) => part.trim());
  const city = rest.length ? rest[rest.length - 1] : street;

  return (
    <>
      <section className="hm-hero" aria-labelledby="hero-title">
        <div className="hm-hero__bg" aria-hidden="true">
          <Photo image={content.image} sizes="100vw" priority parallax reveal={false} className="hm-hero__media" />
        </div>

        <div className="wrap hm-hero__inner">
          <h1 id="hero-title" className="hm-hero__title" data-hero-title>
            <HeadlineText headline={content.headline} />
          </h1>

          {next ? (
            <div className="hm-next" data-hero-item>
              <p className="hm-next__label">Next up{city ? ` · ${city}` : ''}</p>
              <p className="hm-next__title">
                {date}
                <br />
                {series(next.title)}
              </p>
              <p className="hm-next__meta">
                {[street && rest.length ? street : null, time, next.price].filter(Boolean).join(' · ')}
              </p>
              <a className="btn btn--primary" href={next.href} target="_blank" rel="noopener noreferrer">
                <span className="btn__label">{next.soldOut ? 'Sold out, view event' : 'Reserve a seat'}</span>
                <span className="btn__chip" aria-hidden="true">
                  <ArrowIcon external />
                </span>
                <span className="sr-only"> (opens Luma in a new tab)</span>
              </a>
            </div>
          ) : null}
        </div>
      </section>

      <nav className="hm-formats" aria-label="Event formats">
        <ul className="wrap">
          {content.formats.map((link, i) => (
            <li key={link.label}>
              <a href={link.href}>{link.label}</a>
              {i < content.formats.length - 1 ? (
                <span className="hm-formats__sep" aria-hidden="true">
                  /
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
