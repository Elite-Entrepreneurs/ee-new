import { BrandMark, ButtonLink, Photo, TextLink } from '@/components/ee/primitives';
import type { AboutCtaContent } from '@/services/content';

/**
 * Closing call to action on a warm panel: the line and both actions on the left, a full room
 * at an Elite event on the right. Used to close the About page and, for founders, the homepage.
 */
export function AboutCta({
  content,
  id = 'ab-cta-title',
  tinted = false,
}: {
  content: AboutCtaContent;
  id?: string;
  /** On a tinted ground (the homepage): the panel turns raised white so it still stands out. */
  tinted?: boolean;
}) {
  return (
    <section className={tinted ? 'ab-cta is-tinted' : 'ab-cta'} aria-labelledby={id}>
      <div className="wrap">
        <div className="ab-cta__panel on-beige">
          <div className="ab-cta__copy">
            <BrandMark className="ab-cta__mark" />
            <h2 id={id} className="hm-h2 ab-cta__title" data-reveal="lines">
              {content.heading}
            </h2>
            <div className="ab-cta__actions" data-reveal="fade">
              <ButtonLink link={content.primaryCta} />
              <TextLink link={content.secondaryCta} />
            </div>
          </div>
          <figure className="ab-cta__figure">
            <Photo image={content.image} sizes="(min-width: 992px) 40vw, 92vw" parallax className="ab-cta__photo" />
            <figcaption className="pt-caption">{content.caption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
