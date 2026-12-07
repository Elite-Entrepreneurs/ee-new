import { SectionIndex } from '@/components/ee/primitives';
import { PartnerStoryStage } from '@/features/partners/components/partner-story-stage';
import type { PartnerStoriesContent } from '@/services/content';

/** Partner testimonials: one quote at a time, chosen from the row of partner names. Partners
 * without an approved quote yet are left out. */
export function PartnersStories({ content }: { content: PartnerStoriesContent }) {
  const stories = content.stories.filter((story) => story.quote);
  if (stories.length === 0) return null;
  return (
    <section id="stories" className="section pt-stories" aria-labelledby="pt-stories-title" tabIndex={-1}>
      <div className="wrap">
        <SectionIndex index={content.index} label={content.label} heading={content.heading} />
        <h2 id="pt-stories-title" className="hm-h2 pt-stories__title" data-reveal="lines">
          {content.heading}
        </h2>
        <div data-reveal="fade">
          <PartnerStoryStage stories={stories} />
        </div>
      </div>
    </section>
  );
}
