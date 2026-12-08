import { EcosystemIndex } from '@/features/home/components/ecosystem-index';
import type { EcosystemContent } from '@/services/content';

/** The ecosystem: one row per format, each linking to its section on the Events page. */
export function Ecosystem({ content }: { content: EcosystemContent }) {
  return (
    <section id="ecosystem" className="section hm-eco" aria-labelledby="eco-title" tabIndex={-1}>
      <div className="wrap">
        <h2 id="eco-title" className="hm-eco__label" data-reveal="fade">
          {content.heading}
        </h2>
        {/* Rows still carrying a bracketed placeholder name wait for the real name. */}
        <EcosystemIndex items={content.items.filter((item) => !item.name.startsWith('[') && !item.status)} />
      </div>
    </section>
  );
}
