import { MailOpen, PenLine, UserRoundCheck } from 'lucide-react';
import { ButtonLink, ICON_STROKE } from '@/components/ee/primitives';
import type { HomeInviteContent } from '@/services/content';

/** One icon per step, in order: you write, we read, you hear back. */
const STEP_ICONS = [PenLine, UserRoundCheck, MailOpen];

/** The homepage's closing ask, on its one dark band: the invite button and what happens next. */
export function InviteCta({ content }: { content: HomeInviteContent }) {
  return (
    <section className="section hm-invite" aria-labelledby="hm-invite-title">
      <div className="wrap hm-invite__grid">
        <div className="hm-invite__copy">
          <h2 id="hm-invite-title" className="hm-h2" data-reveal="lines">
            {content.heading}
          </h2>
          <div className="hm-invite__action" data-reveal="fade">
            <ButtonLink link={content.cta} variant="light" />
            <p className="hm-invite__lead">{content.lead}</p>
          </div>
        </div>

        <ol className="hm-invite__steps" data-stagger>
          {content.steps.map((step, index) => {
            const Icon = STEP_ICONS[index % STEP_ICONS.length]!;
            return (
              <li key={step.title} className="hm-invite__step" data-stagger-item>
                <Icon className="hm-invite__icon" size={24} aria-hidden="true" {...ICON_STROKE} />
                <h3 className="hm-invite__title">{step.title}</h3>
                <p className="hm-invite__text">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
