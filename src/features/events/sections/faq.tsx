import { Plus } from 'lucide-react';
import { ButtonLink, ICON_STROKE } from '@/components/ee/primitives';
import { JsonLd, faqJsonLd } from '@/lib/seo/json-ld';
import type { FaqContent } from '@/services/content';

/** Common questions as native disclosures: the answers are in the HTML and work without JS. */
export function EventsFaq({ content }: { content: FaqContent }) {
  return (
    <section id="faq" className="section ev-faq" aria-labelledby="faq-title">
      <JsonLd data={faqJsonLd(content.items)} />
      <div className="wrap ev-faq__grid">
        <div className="ev-faq__head">
          <h2 id="faq-title" className="hm-h2" data-reveal="lines">
            {content.heading}
          </h2>
          <ButtonLink link={content.cta} />
        </div>
        <div className="ev-faq__list">
          {content.items.map((item) => (
            <details key={item.question} className="ev-faq__item">
              <summary className="ev-faq__q">
                <h3>{item.question}</h3>
                <Plus className="ev-faq__icon" size={20} aria-hidden="true" {...ICON_STROKE} />
              </summary>
              <p className="ev-faq__a">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
