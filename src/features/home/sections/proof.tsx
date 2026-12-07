import Image from 'next/image';
import type { ProofContent } from '@/services/content';

/**
 * Proof strip: a short label, then a slow marquee of the businesses whose people come to our
 * events. The logo list is rendered twice for a seamless loop (the copy is hidden from
 * assistive tech); with reduced motion the marquee stops and the logos wrap.
 */
export function Proof({ content }: { content: ProofContent }) {
  const logos = (copy: boolean) =>
    content.logos.map(({ name, logo }) => (
      <li key={`${name}-${copy ? 'b' : 'a'}`} className="hm-marquee__item">
        <Image
          src={logo.src}
          alt={copy ? '' : logo.alt}
          width={logo.width}
          height={logo.height}
          sizes="150px"
          className="hm-marquee__logo"
        />
      </li>
    ));

  return (
    <section className="hm-proof" aria-labelledby="proof-title">
      <div className="wrap">
        <h2 id="proof-title" className="mono hm-proof__label" data-reveal="fade">
          {content.label}
        </h2>
      </div>

      <div className="hm-marquee" role="group" aria-label={content.label} data-reveal="fade">
        <ul className="hm-marquee__track">{logos(false)}</ul>
        <ul className="hm-marquee__track" aria-hidden="true">
          {logos(true)}
        </ul>
      </div>
    </section>
  );
}
