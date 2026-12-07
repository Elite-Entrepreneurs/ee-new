import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { ICON_STROKE } from '@/components/ee/primitives';

/**
 * Icons for platform and social links, from Lucide like the rest of the site. Lucide carries no
 * brand logos, and every link already names its platform in text, so platforms share the
 * external-link arrow; only the Luma calendar gets its own glyph.
 */
export type IconName = 'calendar' | 'arrow';

export function LinkIcon({ name }: { name: IconName }) {
  const Icon = name === 'calendar' ? CalendarDays : ArrowUpRight;
  return <Icon size={20} aria-hidden="true" {...ICON_STROKE} />;
}

/** Picks an icon from a link's host. */
export function iconForHref(href: string): IconName {
  return /luma\.com|lu\.ma/.test(href) ? 'calendar' : 'arrow';
}
