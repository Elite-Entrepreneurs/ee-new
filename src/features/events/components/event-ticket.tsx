import { ArrowIcon } from '@/components/ee/primitives';
import type { NextUp } from '@/features/events/next-up';

/**
 * The "next up" ticket stub shared by the event series. With a Luma event it links to the
 * event page (new tab); otherwise it states that the date is to be announced.
 */
export function EventTicket({ next, className }: { next: NextUp; className?: string }) {
  const body = (
    <>
      <span className="ev-ticket__label">{next.label}</span>
      <span className="ev-ticket__text">
        {next.text}
        {next.href ? <ArrowIcon external className="ev-ticket__icon" /> : null}
      </span>
    </>
  );
  return next.href ? (
    <a
      className={`ev-ticket ev-ticket--link${className ? ` ${className}` : ''}`}
      href={next.href}
      target="_blank"
      rel="noopener noreferrer"
      data-reveal="fade"
    >
      {body}
      <span className="sr-only"> (opens Luma in a new tab)</span>
    </a>
  ) : (
    <p className={`ev-ticket${className ? ` ${className}` : ''}`} data-reveal="fade">
      {body}
    </p>
  );
}
