import type { CSSProperties } from 'react';
import { EcosystemIndex } from '@/features/home/components/ecosystem-index';
import type { EcosystemContent } from '@/services/content';

/**
 * The program: one row per format, each linking to its section on the Events page. On wide, tall
 * screens the list holds in place (sticky) while the scroll steps through the formats, one open at
 * a time; the spacer after it is that scroll distance (PageMotion drives the steps).
 */
export function Ecosystem({ content }: { content: EcosystemContent }) {
  // Rows still carrying a bracketed placeholder name, or a "coming soon" tag, stay off the list.
  const items = content.items.filter((item) => !item.name.startsWith('[') && !item.status);
  return (
    <section id="ecosystem" className="section hm-eco" aria-labelledby="eco-title" tabIndex={-1}>
      <div className="hm-eco__stage" style={{ '--eco-steps': items.length } as CSSProperties}>
        <div className="wrap hm-eco__pin">
          <h2 id="eco-title" className="hm-eco__label" data-reveal="fade">
            {content.heading}
          </h2>
          <EcosystemIndex items={items} />
        </div>
        <div className="hm-eco__spacer" aria-hidden="true" />
      </div>
    </section>
  );
}
