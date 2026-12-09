import { HeadlineText, Photo, TextLink } from '@/components/ee/primitives';
import type { StoryContent } from '@/services/content';

/**
 * The founder's story: the headline runs large on the left, closing on a serif-italic phrase; on
 * the right the founder's portrait and the story, two short paragraphs.
 */
export function Story({ content }: { content: StoryContent }) {
  return (
    <section id="about" className="section hm-story" aria-labelledby="story-title" tabIndex={-1}>
      <div className="wrap hm-story__grid">
        <h2 id="story-title" className="hm-story__title" data-reveal="lines">
          <HeadlineText headline={content.heading} />
        </h2>

        <div className="hm-story__body">
          <div className="hm-story__who" data-reveal="fade">
            <Photo image={content.author.photo} sizes="84px" className="hm-story__avatar" />
            <p>{content.author.name}</p>
          </div>
          {content.paragraphs.map((paragraph) => (
            <p key={paragraph} className="hm-story__text" data-reveal="fade">
              {paragraph}
            </p>
          ))}
          <div data-reveal="fade">
            <TextLink link={content.cta} />
          </div>
        </div>
      </div>
    </section>
  );
}
