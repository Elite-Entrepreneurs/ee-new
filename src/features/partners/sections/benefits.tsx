import { CalendarDays, Camera, Handshake, MessagesSquare, Mic, Wallet, type LucideIcon } from 'lucide-react';
import Image from 'next/image';
import { ButtonLink, ICON_STROKE } from '@/components/ee/primitives';
import { cn } from '@/lib/utils';
import type { Link, PartnerBenefit, PartnersBenefitsContent } from '@/services/content';

const ICONS: Record<PartnerBenefit['icon'], LucideIcon> = {
  introductions: Handshake,
  stage: Mic,
  buyers: Wallet,
  relationships: MessagesSquare,
  content: Camera,
  reach: CalendarDays,
};

/**
 * What partners get: a mosaic of Elite's own event photos and solid tiles, each with an icon, a
 * name and one short line. The last tile is the ask. Tile positions are set in CSS by icon name.
 */
export function PartnersBenefits({ content, bookCall }: { content: PartnersBenefitsContent; bookCall: Link }) {
  return (
    <section id="benefits" className="section pt-get" aria-labelledby="pt-get-title" tabIndex={-1}>
      <div className="wrap">
        <h2 id="pt-get-title" className="hm-h2 pt-get__title" data-reveal="lines">
          {content.heading}
        </h2>

        <div className="pt-mosaic" data-stagger>
          {content.items.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <article
                key={item.title}
                className={cn('pt-tile', `pt-tile--${item.icon}`, item.image && 'pt-tile--photo')}
                data-stagger-item
              >
                {item.image ? (
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    width={item.image.width}
                    height={item.image.height}
                    sizes="(min-width: 992px) 50vw, 100vw"
                    className="pt-tile__img"
                    style={item.image.focus ? { objectPosition: item.image.focus } : undefined}
                  />
                ) : null}
                <Icon className="pt-tile__icon" size={28} aria-hidden="true" {...ICON_STROKE} />
                <div className="pt-tile__copy">
                  <h3 className="pt-tile__name">{item.title}</h3>
                  <p className="pt-tile__text">{item.text}</p>
                </div>
              </article>
            );
          })}
          <div className="pt-tile pt-tile--ask" data-stagger-item>
            <p className="pt-tile__lead">{content.lead}</p>
            <ButtonLink link={bookCall} variant="light" />
          </div>
        </div>
      </div>
    </section>
  );
}
