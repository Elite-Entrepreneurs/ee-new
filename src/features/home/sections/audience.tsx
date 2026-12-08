import { Handshake, HeartHandshake, Sprout, Users, X } from 'lucide-react';
import Image from 'next/image';
import { Rings } from '@/components/ee/graphics';
import { ICON_STROKE, SectionIndex } from '@/components/ee/primitives';
import type { AudienceContent } from '@/services/content';

// Decorative, matched to the three "For" lines by position (relationships, long-term, grow together).
const FOR_ICONS = [Handshake, HeartHandshake, Sprout];

/**
 * Who you'll meet: set as type, not cards. The "For" list runs large with a line icon per entry; the
 * "Not for" list sits beside it, quieter, and each line is struck through as it scrolls in.
 * A row of community faces closes the heading.
 */
export function Audience({ content }: { content: AudienceContent }) {
  return (
    <section id="community" className="section hm-aud has-rings" aria-labelledby="aud-title" tabIndex={-1}>
      <Rings corner="bl" />
      <div className="wrap">
        <SectionIndex index={content.index} icon={Users} />

        <div className="hm-aud__head">
          <h2 id="aud-title" className="hm-h2" data-reveal="lines">
            {content.heading}
          </h2>
          <ul className="hm-faces" aria-hidden="true" data-stagger>
            {content.faces.map((face) => (
              <li key={face.src} className="hm-faces__item" data-stagger-item>
                <Image src={face.src} alt="" width={face.width} height={face.height} sizes="72px" />
              </li>
            ))}
          </ul>
        </div>

        <div className="hm-aud__grid">
          <div className="hm-aud__col hm-aud__col--for">
            <h3 className="hm-aud__title">{content.forList.title}</h3>
            <ol className="hm-aud__list" data-stagger>
              {content.forList.items.map((item, i) => {
                const Icon = FOR_ICONS[i % FOR_ICONS.length]!;
                return (
                  <li key={item} className="hm-aud__item" data-stagger-item>
                    <span className="hm-aud__icon" aria-hidden="true">
                      <Icon size={20} {...ICON_STROKE} />
                    </span>
                    {item}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="hm-aud__col hm-aud__col--not" data-inview>
            <h3 className="hm-aud__title">{content.notForList.title}</h3>
            <ul className="hm-aud__list">
              {content.notForList.items.map((item) => (
                <li key={item} className="hm-aud__item">
                  <span className="hm-aud__icon hm-aud__icon--not" aria-hidden="true">
                    <X size={16} {...ICON_STROKE} />
                  </span>
                  <span className="hm-aud__strike">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
