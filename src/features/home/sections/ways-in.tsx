import Image from 'next/image';
import { ArrowIcon } from '@/components/ee/primitives';
import { cn } from '@/lib/utils';
import type { WaysInContent } from '@/services/content';

/**
 * Ways into the room: the formats as one photo mosaic, The Fifteen large. Each tile is a link to
 * its section on the Events page; a flat dark wash keeps the white type readable on any photo.
 */
export function WaysIn({ content }: { content: WaysInContent }) {
  return (
    <section id="ecosystem" className="section hm-ways" aria-labelledby="ways-title" tabIndex={-1}>
      <div className="wrap">
        <h2 id="ways-title" className="hm-h2 hm-head" data-reveal="lines">
          {content.heading}
        </h2>

        <ul className="hm-ways__grid" data-stagger>
          {content.tiles.map((tile, index) => {
            const featured = index === 0;
            const words = tile.name.split(' ');
            const last = words.pop();
            return (
              <li key={tile.name} className={cn('hm-tile', `hm-tile--${index}`)} data-stagger-item>
                <Image
                  src={tile.image.src}
                  alt=""
                  width={tile.image.width}
                  height={tile.image.height}
                  sizes={featured ? '(min-width: 992px) 58vw, 92vw' : '(min-width: 992px) 42vw, 92vw'}
                  style={tile.image.focus ? { objectPosition: tile.image.focus } : undefined}
                />
                <div className="hm-tile__text">
                  <h3 className="hm-tile__name">
                    <a href={tile.href} className="hm-tile__link">
                      {featured ? (
                        <>
                          {words.join(' ')} <span className="serif">{last}</span>
                        </>
                      ) : (
                        tile.name
                      )}
                    </a>
                  </h3>
                  <p className="hm-tile__desc">{tile.text}</p>
                </div>
                <span className="hm-tile__go" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
