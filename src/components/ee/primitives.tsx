import { ArrowRight, ArrowUpRight, Check, type LucideIcon } from 'lucide-react';
import Image from 'next/image';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { Headline, ImageAsset, Link } from '@/services/content';
import { cn } from '@/lib/utils';

/**
 * Shared building blocks of the Elite design system. All are Server Components; motion is
 * attached by `PageMotion` through `data-*` hooks, so nothing here ships client JS.
 */

/**
 * Every icon on the site comes from Lucide with one line weight: 1.5px at any size
 * (`absoluteStrokeWidth`), so icons sized to small text and large chips read as one set.
 */
export const ICON_STROKE = { strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

/** A line icon in a hairline circle: the quiet stand-in for list numbers. Decorative. */
export function Ico({ icon: Icon, size = 'md' }: { icon: LucideIcon; size?: 'md' | 'lg' }) {
  return (
    <span className={cn('ico', size === 'lg' && 'ico--lg')} aria-hidden="true">
      <Icon size={size === 'lg' ? 24 : 18} {...ICON_STROKE} />
    </span>
  );
}

export function ArrowIcon({ className, external }: { className?: string; external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return <Icon className={cn('btn__icon', className)} aria-hidden="true" {...ICON_STROKE} />;
}

export function CheckIcon({ className, size = 18 }: { className?: string; size?: number }) {
  return <Check className={className} size={size} aria-hidden="true" {...ICON_STROKE} />;
}

const externalProps = (link: Link) =>
  link.external ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : ({} as const);

type ButtonVariant = 'primary' | 'secondary' | 'light';

/**
 * A link styled as a button. External links get a new-tab hint for screen readers. A link with
 * an empty `href` is not live yet: it renders as a disabled, non-navigating button.
 */
export function ButtonLink({
  link,
  variant = 'primary',
  size,
  className,
  icon = true,
  ...rest
}: {
  link: Link;
  variant?: ButtonVariant;
  size?: 'sm';
  icon?: boolean;
} & Omit<ComponentPropsWithoutRef<'a'>, 'href'>) {
  if (!link.href) {
    return (
      <span
        className={cn('btn', `btn--${variant}`, size && `btn--${size}`, 'is-pending', className)}
        aria-disabled="true"
      >
        <span className="btn__label">{link.label}</span>
      </span>
    );
  }
  return (
    <a
      href={link.href}
      className={cn('btn', `btn--${variant}`, size && `btn--${size}`, className)}
      {...externalProps(link)}
      {...rest}
    >
      <span className="btn__label">{link.label}</span>
      {link.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      {icon ? (
        <span className="btn__chip" aria-hidden="true">
          <ArrowIcon external={link.external} />
        </span>
      ) : null}
    </a>
  );
}

/** Underlined text link with an arrow. */
export function TextLink({ link, className }: { link: Link; className?: string }) {
  return (
    <a href={link.href} className={cn('tlink', className)} {...externalProps(link)}>
      <span>{link.label}</span>
      {link.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      <ArrowIcon external={link.external} />
    </a>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('eyebrow', className)}>{children}</p>;
}

const sameWords = (a: string, b: string) => {
  const norm = (t: string) =>
    t
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  return norm(a) === norm(b);
};

/**
 * Section marker: a hairline with corner ticks, and a short label when it adds something the
 * heading doesn't say. Labels that only repeat the heading are dropped. The section number is
 * kept in content (`index`) for ordering but not shown: it carried no meaning for the reader.
 */
export function SectionIndex({
  label,
  heading,
  aside,
  icon: Icon,
}: {
  index?: string;
  /** Optional line icon shown in a hairline chip at the start of the marker. */
  icon?: LucideIcon;
  label?: string;
  heading?: string;
  aside?: ReactNode;
}) {
  const shown = label && !(heading && sameWords(label, heading)) ? label : undefined;
  return (
    <div className={cn('sx', !shown && !aside && !Icon && 'sx--bare')} data-reveal="fade">
      {Icon ? (
        <span className="sx__icon" aria-hidden="true">
          <Icon size={16} {...ICON_STROKE} />
        </span>
      ) : null}
      {shown ? <p className="sx__label">{shown}</p> : null}
      {aside ? <div className="sx__aside">{aside}</div> : null}
    </div>
  );
}

/** Headline text with an optional closing phrase set in the italic serif. */
export function HeadlineText({ headline }: { headline: Headline }) {
  return (
    <>
      {headline.text}
      {headline.accent ? (
        <>
          {' '}
          <span className="serif">{headline.accent}</span>
        </>
      ) : null}
    </>
  );
}

/** Section index (or eyebrow) + heading (+ optional intro/side content). `split` puts the side column right on desktop. */
export function SectionHeader({
  id,
  index,
  label,
  heading,
  intro,
  side,
  split,
  className,
}: {
  id?: string;
  index?: string;
  label: string;
  heading: ReactNode;
  intro?: string;
  side?: ReactNode;
  split?: boolean;
  className?: string;
}) {
  return (
    <header className={cn('sh', split && 'sh--split', className)}>
      {index ? <SectionIndex index={index} label={label} /> : <Eyebrow>{label}</Eyebrow>}
      <h2 id={id} className="h2" data-reveal="lines">
        {heading}
      </h2>
      {intro || side ? (
        <div className="sh__side" data-reveal="fade">
          {intro ? <p className="sh__intro">{intro}</p> : null}
          {side}
        </div>
      ) : null}
    </header>
  );
}

/**
 * Image frame. `reveal` picks the scroll entrance: "mask" wipes the frame open from the bottom
 * while the image settles (default), "clip" rises and settles, `false` leaves it to a parent.
 * `parallax` lets PageMotion drift the image inside the frame on scroll.
 */
export function Photo({
  image,
  sizes,
  priority,
  className,
  parallax,
  reveal = 'mask',
}: {
  image: ImageAsset;
  sizes: string;
  priority?: boolean;
  className?: string;
  parallax?: boolean;
  reveal?: 'mask' | 'clip' | false;
}) {
  return (
    <div className={cn('media', className)} data-reveal={reveal || undefined}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        priority={priority}
        // Above-the-fold photos decode with the paint instead of popping in a moment later.
        decoding={priority ? 'sync' : undefined}
        quality={85}
        style={image.focus ? { objectPosition: image.focus } : undefined}
        data-parallax={parallax ? '' : undefined}
      />
    </div>
  );
}

/** The Elite monogram, tinted with currentColor. Decorative: pair it with visible or sr-only text. */
export function BrandMark({ className }: { className?: string }) {
  return <span className={cn('mark', className)} aria-hidden="true" />;
}

/**
 * Text that may hold [bracketed] placeholders from the content brief. Each placeholder is set
 * apart as a marked slot so unfinished copy is obvious on the page and easy to find later.
 */
export function SlotText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('[') && part.endsWith(']') ? (
          <span key={i} className="slot-text">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
