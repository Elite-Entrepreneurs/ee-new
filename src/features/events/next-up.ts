import type { NextUpRule } from '@/services/content';
import type { UpcomingEvent } from '@/services/events/luma';

export interface NextUp {
  label: string;
  text: string;
  /** Link to the event on Luma, when one is found. */
  href?: string;
}

/** Shown when nothing on Luma matches the series yet. */
export const TO_BE_ANNOUNCED = 'To be announced soon.';

/** "Side Quests: Founders Padel Night" → "Founders Padel Night". */
const shortTitle = (title: string) => {
  const rest = title.split(':').slice(1).join(':').trim();
  return rest || title;
};

/**
 * The next event in a series, read from the Luma calendar (events arrive soonest first).
 * Without a match the ticket says the date is to be announced, never a made-up one.
 */
export function resolveNextUp(rule: NextUpRule, events: UpcomingEvent[]): NextUp {
  const pattern = new RegExp(rule.match, 'i');
  const event = events.find((item) => pattern.test(item.title));
  if (!event) return { label: rule.label, text: TO_BE_ANNOUNCED };

  const date = new Intl.DateTimeFormat('en-CA', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: event.timeZone,
  }).format(new Date(event.startsAt));
  const text = [shortTitle(event.title), date, event.place].filter(Boolean).join(' · ');
  return { label: rule.label, text, href: event.href };
}
