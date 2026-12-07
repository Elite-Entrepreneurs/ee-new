import { BrandMark, Photo, SectionIndex, SlotText } from '@/components/ee/primitives';
import type { AboutStoryContent } from '@/services/content';
import { cn } from '@/lib/utils';

/**
 * How it started: the story in a narrow reading column beside a thin rail that draws down as it
 * comes into view, one dot per paragraph. A paragraph can carry a small marker (a year, a name)
 * or a row of figures. The opener and the turning points are set larger, and a signature
 * (name, then role) closes it.
 * Two captioned pictures sit under the heading, the second overlapping the first.
 */
export function AboutStory({ content }: { content: AboutStoryContent }) {
  return (
    <section id="story" className="section ab-story" aria-labelledby="ab-story-title" tabIndex={-1}>
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} heading={content.heading} />

        <div className="ab-story__grid">
          <div className="ab-story__aside">
            <h2 id="ab-story-title" className="hm-h2 ab-story__title" data-reveal="lines">
              {content.heading}
            </h2>

            <div className="ab-story__photos">
              {content.photos.map((photo, i) => (
                <figure key={photo.caption} className={cn('ab-slot', i === 1 && 'ab-story__photo-inset')}>
                  {photo.image ? (
                    <Photo
                      image={photo.image}
                      sizes={i === 0 ? '(min-width: 992px) 30vw, 70vw' : '(min-width: 992px) 18vw, 45vw'}
                      className="ab-slot__frame"
                    />
                  ) : (
                    <div className="ab-slot__frame ab-slot__empty" aria-hidden="true" data-reveal="fade">
                      <BrandMark className="ab-slot__mark" />
                    </div>
                  )}
                  <figcaption className="ab-slot__caption">{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className="ab-story__body">
            <ol className="ab-story__rail" data-inview>
              {content.beats.map((beat, i) => (
                <li
                  key={beat.lines[0]}
                  className={cn(
                    'ab-story__step',
                    i === 0 && 'is-first',
                    beat.turn && 'is-turn',
                    beat.marker && 'has-marker',
                  )}
                  data-reveal="fade"
                >
                  {beat.marker ? <span className="ab-story__marker">{beat.marker}</span> : null}
                  {beat.stats ? (
                    <dl className="ab-story__stats">
                      {beat.stats.map((stat) => (
                        <div key={stat.label} className="ab-story__stat">
                          <dt>{stat.label}</dt>
                          <dd data-count>{stat.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  <p>
                    <SlotText text={beat.lines.join(' ')} />
                  </p>
                </li>
              ))}
            </ol>

            <SignOff text={content.signOff} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** "Splash, Founder": the name set like a signature, the role as a small label under it. */
function SignOff({ text }: { text: string }) {
  const [name, ...role] = text.split(', ');
  return (
    <p className="ab-story__sign" data-reveal="fade">
      <span className="ab-story__sign-name">{name}</span>
      {role.length ? <span className="ab-story__sign-role">{role.join(', ')}</span> : null}
    </p>
  );
}
