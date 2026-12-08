import Image from 'next/image';
import { ArrowIcon } from '@/components/ee/primitives';
import { cn } from '@/lib/utils';
import type { EcosystemItem } from '@/services/content';

/**
 * The program as an index of formats. Each is one hairline-ruled row: the name, a line on what it
 * is, an arrow. The first row stands open with its photo; the rest stay as plain rows. The whole
 * row is the link. Pure CSS: no client JS.
 */
export function EcosystemIndex({ items }: { items: EcosystemItem[] }) {
  return (
    <ol className="eco" data-stagger>
      {items.map((item, index) => {
        const open = index === 0;
        const words = item.name.split(' ');
        const last = words.pop();
        const name = open ? (
          <>
            {words.join(' ')} <span className="serif">{last}</span>
          </>
        ) : (
          item.name
        );
        return (
          <li key={item.name} className={cn('eco__row', open && 'is-open')} data-stagger-item>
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
            {open ? (
              <div className="eco__media">
                <Image
                  src={item.image.src}
                  alt=""
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(min-width: 1320px) 1320px, 92vw"
                  style={item.image.focus ? { objectPosition: item.image.focus } : undefined}
                />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
