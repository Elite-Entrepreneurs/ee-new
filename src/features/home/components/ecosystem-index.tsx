import Image from 'next/image';
import { ArrowIcon } from '@/components/ee/primitives';
import { cn } from '@/lib/utils';
import type { EcosystemItem } from '@/services/content';

/**
 * The program as an index of formats. Each is one hairline-ruled row: the name, a line on what it
 * is, an arrow. Every row holds its photo, closed. One row is open at a time (`is-active`): the first
 * on load, then whichever the scroll has reached (PageMotion), or the one hovered or focused. The
 * whole row is the link.
 */
export function EcosystemIndex({ items }: { items: EcosystemItem[] }) {
  return (
    <ol className="eco" data-stagger>
      {items.map((item, index) => {
        const featured = index === 0;
        const words = item.name.split(' ');
        const last = words.pop();
        const name = featured ? (
          <>
            {words.join(' ')} <span className="serif">{last}</span>
          </>
        ) : (
          item.name
        );
        return (
          <li key={item.name} className={cn('eco__row', featured && 'is-active')} data-stagger-item>
            <h3 className="eco__name">
              {item.href ? (
                <a href={item.href} className="eco__link">
                  {name}
                </a>
              ) : (
                name
              )}
            </h3>
            {item.text ? <p className="eco__text">{item.text}</p> : null}
            {item.href ? (
              <span className="eco__go" aria-hidden="true">
                <ArrowIcon external />
              </span>
            ) : null}
            <div className="eco__reveal" aria-hidden="true">
              <div className="eco__clip">
                <div className="eco__media">
                  <Image
                    src={item.image.src}
                    alt=""
                    width={item.image.width}
                    height={item.image.height}
                    sizes="(min-width: 1320px) 1320px, 92vw"
                    loading="eager"
                    fetchPriority="low"
                    style={item.image.focus ? { objectPosition: item.image.focus } : undefined}
                  />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
