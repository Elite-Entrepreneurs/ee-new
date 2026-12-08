import { TextLink } from '@/components/ee/primitives';
import type { PartnerBandContent } from '@/services/content';

/** Partner strip: a quiet line for brands, after the founder call to action. */
export function PartnerBand({ content }: { content: PartnerBandContent }) {
  return (
    <section className="hm-partner" aria-label="For partners">
      <div className="wrap hm-partner__inner">
        <p className="hm-partner__text">{content.heading}</p>
        <TextLink link={content.cta} />
      </div>
    </section>
  );
}
