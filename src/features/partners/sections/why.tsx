import { Camera, Infinity, Users } from 'lucide-react';
import { Ico, Photo, SectionIndex } from '@/components/ee/primitives';
import type { PartnersWhyContent } from '@/services/content';

// Decorative, matched to the list by position.
const ICONS = [Users, Camera, Infinity];

/**
 * Why brands partner with EE: the headline runs wide; the argument sits beside a tall photo
 * with a smaller one cut into its corner. The three reasons follow as numbered columns on a
 * rule that draws in, not as cards.
 */
export function PartnersWhy({ content }: { content: PartnersWhyContent }) {
  const [main] = content.images;
  return (
    <section id="why" className="section pt-why" aria-labelledby="pt-why-title" tabIndex={-1}>
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} heading={content.heading} />
        <h2 id="pt-why-title" className="hm-h2 pt-why__title" data-reveal="lines">
          {content.heading}
        </h2>

        <div className="pt-why__grid">
          <div className="pt-why__body">
            <p className="pt-why__lines" data-reveal="words">
              {content.lines.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </p>
            <p className="pt-why__text" data-reveal="fade">
              {content.body}
            </p>
          </div>

          <div className="pt-why__media">
            <Photo image={main} sizes="(min-width: 992px) 34vw, 70vw" parallax className="pt-why__main" />
          </div>
        </div>

        <ol className="pt-reasons" data-inview data-stagger>
          {content.benefits.map((benefit, i) => (
            <li key={benefit.title} className="pt-reasons__item" data-stagger-item>
              <span className="pt-reasons__num" aria-hidden="true">
                <Ico icon={ICONS[i % ICONS.length]!} />
              </span>
              <h3 className="pt-reasons__title">{benefit.title}</h3>
              {benefit.text ? <p className="pt-reasons__text">{benefit.text}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
