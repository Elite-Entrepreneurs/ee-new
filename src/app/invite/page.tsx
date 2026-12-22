import type { Metadata } from 'next';
import { HeadlineText } from '@/components/ee/primitives';
import { SiteFooter } from '@/components/ee/site-footer';
import { SiteNav } from '@/components/ee/site-nav';
import { InviteForm } from '@/features/invite/components/invite-form';
import { PageMotion } from '@/lib/motion/page-motion';
import { SmoothScroll } from '@/lib/motion/smooth-scroll';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getInviteNextSteps } from '@/services/invites/next-steps';
import { getInviteIntegrations } from '@/services/invites/config';
import { settingsForSubpage } from '@/lib/site-links';
import { getInvitePage, getSiteSettings } from '@/services/content';

export const dynamic = 'force-static';

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getInvitePage();
  return buildPageMetadata(seo);
}

/**
 * Request an Invite: the pitch and the three steps on the left (sticky on desktop), the
 * qualifying form on a raised panel on the right. Target of the navigation's main button.
 */
export default async function InvitePage() {
  const [baseSettings, page] = await Promise.all([getSiteSettings(), getInvitePage()]);
  const settings = settingsForSubpage(baseSettings);
  const integrations = getInviteIntegrations();

  return (
    <>
      <SiteNav brand={settings.brand} navigation={settings.navigation} contact={settings.contact} homeHref="/" />
      <main id="main-content" className="hm-page iv-page" tabIndex={-1}>
        <section className="iv" aria-labelledby="iv-title">
          <div className="wrap iv__grid">
            <div className="iv__head">
              <h1 id="iv-title" className="hm-display iv__title" data-hero-title>
                <HeadlineText headline={page.headline} />
              </h1>
              <p className="iv__lead" data-hero-item>
                {page.lead}
              </p>
              <ol className="iv__steps" data-hero-item>
                {page.steps.map((step, i) => (
                  <li key={step.title} className="iv__step">
                    <span className="iv__step-num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p>
                      <strong>{step.title}</strong> {step.text}
                    </p>
                  </li>
                ))}
              </ol>
              <p className="iv__note" data-hero-item>
                {page.note}
              </p>
            </div>

            <div className="iv__panel" data-hero-item>
              <InviteForm
                content={page.form}
                stepped
                contactEmail={settings.contact.email}
                accepting={Boolean(integrations.notion || integrations.crm || integrations.slack)}
                next={getInviteNextSteps(settings.newsletter)}
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
      <SmoothScroll />
      <PageMotion />
    </>
  );
}
