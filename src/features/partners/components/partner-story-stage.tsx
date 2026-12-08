'use client';

import { MessageSquareQuote } from 'lucide-react';
import Image from 'next/image';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ICON_STROKE } from '@/components/ee/primitives';
import { cn } from '@/lib/utils';
import type { PartnerStory } from '@/services/content';

/**
 * One partner testimonial: the person's photo when there is one, then the partner's logo, the
 * quote and who said it. Long quotes are set a size smaller.
 */
export function PartnerStoryCard({ story }: { story: PartnerStory }) {
  const photo = story.person?.photo;
  const long = (story.quote?.length ?? 0) > 320;
  return (
    <figure
      className={cn('ps-card', photo && 'has-photo', long && 'is-long')}
      aria-label={`${story.partner} testimonial`}
    >
      {photo ? (
        <div className="ps-card__media">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 992px) 16rem, 60vw"
            className="ps-card__photo"
            style={photo.focus ? { objectPosition: photo.focus } : undefined}
          />
        </div>
      ) : null}

      <div className="ps-card__body">
        <Image
          src={story.logo.src}
          alt={story.partner}
          width={story.logo.width}
          height={story.logo.height}
          sizes="180px"
          className="ps-card__logo"
        />
        <blockquote className="ps-card__quote">
          <p>{story.quote}</p>
        </blockquote>
        {story.person ? (
          <figcaption className="ps-card__person">
            <span className="ps-card__name">{story.person.name}</span>
            <span className="ps-card__role">
              {story.person.role ? `${story.person.role}, ` : ''}
              {story.partner}
            </span>
          </figcaption>
        ) : null}
      </div>
    </figure>
  );
}

/**
 * Partner testimonials as tabs: the partner names are the tab list (click, or arrow keys / Home / End),
 * the active quote fills the stage. No autoplay.
 */
export function PartnerStoryStage({ stories }: { stories: PartnerStory[] }) {
  const [index, setIndex] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const active = stories[index];
  if (!active) return null;

  const select = (next: number) => {
    setIndex(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = stories.length - 1;
    const map: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next);
  };

  return (
    <div className="ps">
      <div ref={tabsRef} className="ps__tabs" role="tablist" aria-label="Partners" onKeyDown={onKeyDown}>
        {stories.map((story, i) => (
          <button
            key={story.partner}
            id={`${baseId}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${baseId}-panel`}
            tabIndex={i === index ? 0 : -1}
            className={cn('ps__tab', i === index && 'is-active')}
            onClick={() => setIndex(i)}
          >
            <span className="ps__tab-num" aria-hidden="true">
              <MessageSquareQuote size={16} {...ICON_STROKE} />
            </span>
            <span className="ps__tab-name">{story.partner}</span>
          </button>
        ))}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${index}`}
        className="ps__panel"
        tabIndex={0}
      >
        <div key={index} className="ps__swap">
          <PartnerStoryCard story={active} />
        </div>
      </div>
    </div>
  );
}
