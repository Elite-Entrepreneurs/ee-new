import { X } from 'lucide-react';
import { ICON_STROKE } from '@/components/ee/primitives';
import type { AudienceContent } from '@/services/content';

/**
 * Who you'll meet: set as type, not cards. The "For" list runs large; the
 * "Not for" list sits beside it, quieter, each line marked with an X.
 */
export function Audience({ content }: { content: AudienceContent }) {
  return (
    <section id="community" className="section hm-aud" aria-labelledby="aud-title" tabIndex={-1}>
      <div className="wrap">
        <div className="hm-aud__head">
          <h2 id="aud-title" className="hm-h2" data-reveal="lines">
            {content.heading}
          </h2>
        </div>

        <div className="hm-aud__grid">
          <div className="hm-aud__col hm-aud__col--for">
            <h3 className="hm-aud__title">{content.forList.title}</h3>
            <ol className="hm-aud__list" data-stagger>
              {content.forList.items.map((item) => (
                <li key={item} className="hm-aud__item" data-stagger-item>
                  {item}
                </li>
              ))}
            </ol>
          </div>

          <div className="hm-aud__col hm-aud__col--not" data-inview>
            <h3 className="hm-aud__title">{content.notForList.title}</h3>
            <ul className="hm-aud__list">
              {content.notForList.items.map((item) => (
                <li key={item} className="hm-aud__item">
                  <span className="hm-aud__icon--not" aria-hidden="true">
                    <X size={16} {...ICON_STROKE} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
