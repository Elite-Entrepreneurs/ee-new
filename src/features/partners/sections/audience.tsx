import { Briefcase, Clapperboard, Code, Megaphone, ShoppingBag, TrendingUp } from 'lucide-react';
import { Ico, Photo, SectionIndex } from '@/components/ee/primitives';
import type { PartnersAudienceContent } from '@/services/content';

// Decorative, matched to the list by position.
const ICONS = [ShoppingBag, Briefcase, Megaphone, Code, TrendingUp, Clapperboard];

/**
 * Who's in the room: the heading and a line on who the room is, then a grid of the groups in
 * it, each with why they matter to a partner. Closes on the founders the room is built around,
 * set apart in brown, over a letterboxed photo of the room itself.
 */
export function PartnersAudience({ content }: { content: PartnersAudienceContent }) {
  return (
    <section id="audience" className="section pt-aud" aria-labelledby="pt-aud-title" tabIndex={-1}>
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} heading={content.heading} />

        <div className="pt-aud__layout">
          <div className="pt-aud__head">
            <h2 id="pt-aud-title" className="hm-h2 pt-aud__title" data-reveal="lines">
              {content.heading}
            </h2>
            {content.lead ? (
              <p className="pt-aud__lead" data-reveal="fade">
                {content.lead}
              </p>
            ) : null}
          </div>

          <div className="pt-aud__body">
            <ul className="pt-roles" data-stagger>
              {content.items.map((item, i) => (
                <li key={item.title} className="pt-roles__item" data-stagger-item>
                  <span className="pt-roles__num" aria-hidden="true">
                    <Ico icon={ICONS[i % ICONS.length]!} />
                  </span>
                  <h3 className="pt-roles__title">{item.title}</h3>
                  <p className="pt-roles__text">{item.text}</p>
                </li>
              ))}
            </ul>
            <p className="pt-aud__highlight" data-reveal="fade">
              {content.highlight}
            </p>
          </div>
        </div>

        <figure className="pt-aud__figure">
          <Photo image={content.image} sizes="100vw" parallax className="pt-aud__photo" />
          <figcaption className="pt-caption">{content.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
