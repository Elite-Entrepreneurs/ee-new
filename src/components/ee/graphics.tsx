import { ArrowDown } from 'lucide-react';
import { ICON_STROKE } from '@/components/ee/primitives';

/**
 * Decorative line graphics. All are aria-hidden SVG/CSS: no client JS, colours from the theme
 * tokens, motion gated by `html.has-motion` and reduced-motion in home.css.
 */

/** A slowly turning ring of text with an arrow at its centre: sits on a photo corner. */
export function RotatingBadge({ text = 'Founders · Operators · Builders · ' }: { text?: string }) {
  return (
    <div className="gfx-badge" aria-hidden="true">
      <svg viewBox="0 0 120 120" className="gfx-badge__ring">
        <defs>
          <path id="gfx-badge-path" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
        </defs>
        <text>
          <textPath href="#gfx-badge-path" textLength="286" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <ArrowDown className="gfx-badge__icon" size={20} {...ICON_STROKE} />
    </div>
  );
}

export type Corner = 'tl' | 'tr' | 'bl' | 'br';

/**
 * Concentric hairline rings, quarter-cropped by the corner they sit in. The parent needs
 * `has-rings` (positioned, clipped); its content sits above the rings.
 */
export function Rings({ corner = 'br', className }: { corner?: Corner; className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={`gfx-rings gfx-rings--${corner} ${className ?? ''}`} aria-hidden="true">
      {[60, 110, 160, 210, 260].map((r) => (
        <circle key={r} cx="400" cy="400" r={r} />
      ))}
    </svg>
  );
}
