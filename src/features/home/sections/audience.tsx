import {
  BriefcaseBusiness,
  ChartNoAxesColumnIncreasing,
  CodeXml,
  SlidersHorizontal,
  Store,
  Video,
  type LucideIcon,
} from 'lucide-react';
import { ICON_STROKE } from '@/components/ee/primitives';
import type { AudienceContent, AudienceIcon } from '@/services/content';

const ICONS: Record<AudienceIcon, LucideIcon> = {
  store: Store,
  agency: BriefcaseBusiness,
  operator: SlidersHorizontal,
  tech: CodeXml,
  investor: ChartNoAxesColumnIncreasing,
  creator: Video,
};

/** Who you'll meet: the heading and who it is not for on the left, the kinds of people on the right. */
export function Audience({ content }: { content: AudienceContent }) {
  return (
    <section id="community" className="section hm-aud" aria-labelledby="aud-title" tabIndex={-1}>
      <div className="wrap hm-aud__grid">
        <div className="hm-aud__intro">
          <h2 id="aud-title" className="hm-h2" data-reveal="lines">
            {content.heading}
          </h2>
          <p className="hm-aud__lead" data-reveal="fade">
            {content.lead}
          </p>
          <p className="hm-aud__not" data-reveal="fade">
            {content.notFor}
          </p>
        </div>

        <ul className="hm-aud__list" data-stagger>
          {content.groups.map(({ icon, title, text }) => {
            const Icon = ICONS[icon];
            return (
              <li key={title} className="hm-aud__item" data-stagger-item>
                <Icon className="hm-aud__icon" size={24} aria-hidden="true" {...ICON_STROKE} />
                <h3 className="hm-aud__title">{title}</h3>
                <p className="hm-aud__text">{text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
