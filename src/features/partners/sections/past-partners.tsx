import Image from 'next/image';
import type { ImageAsset, PastPartnersContent } from '@/services/content';

/**
 * Optical logo sizing: wide wordmarks would dominate at a shared height and compact marks
 * would vanish at a shared width. Scaling the height by 1/√(aspect ratio) gives every logo
 * roughly the same visual area while keeping its proportions.
 */
function logoHeight(logo: ImageAsset, base = 40): number {
  const aspect = logo.width / logo.height;
  return Math.round(Math.min(base, Math.max(18, (base * 1.25) / Math.sqrt(aspect))));
}

/**
 * Proof, straight after the hero: the partners' white logos on the homepage's maroon band, then
 * the approved numbers.
 */
export function PartnersPast({ content }: { content: PastPartnersContent }) {
  return (
    <section id="past-partners" className="pt-past" aria-labelledby="pt-past-title" tabIndex={-1}>
      <div className="wrap pt-past__layout">
        <h2 id="pt-past-title" className="pt-past__title">
          {content.heading}
        </h2>

        <ul className="pt-wall" data-stagger>
          {content.partners.map(({ name, logo }) => (
            <li key={name} className="pt-wall__cell" data-stagger-item>
              <Image
                src={logo.src}
                alt={name}
                width={logo.width}
                height={logo.height}
                sizes="200px"
                className="pt-wall__logo"
                style={{ height: `${logoHeight(logo)}px` }}
              />
            </li>
          ))}
        </ul>

        <dl className="pt-facts" data-inview>
          {content.facts.map((fact) => (
            <div key={fact.label} className="pt-facts__item">
              <dt className="pt-facts__label">{fact.label}</dt>
              <dd className="pt-facts__value" data-count>
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
